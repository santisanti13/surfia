import { getApp, getApps, initializeApp } from "firebase/app";
import { deleteToken, getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { showSystemNotification } from "@/lib/pwa";

const appId = import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_APP_ID as string | undefined;
const vapidKey = import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_VAPID_KEY as string | undefined;
const MESSAGING_SCOPE = "/firebase-cloud-messaging-push-scope";
const PUSH_REGISTRATION_KEY = "surfia:push-device-registered";

export function senderIdFromAppId(value?: string): string {
  return value?.startsWith("1:") ? value.split(":")[1] ?? "" : "";
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_WEB_API_KEY as string | undefined,
  projectId: import.meta.env.VITE_LOVABLE_CONNECTOR_FIREBASE_MESSAGING_PROJECT_ID as string | undefined,
  appId,
  messagingSenderId: senderIdFromAppId(appId),
};

export type PushResult =
  | { status: "registered" }
  | { status: "not-configured" | "unsupported" | "open-in-new-tab" | "denied" | "storage-error" | "registration-error" };

export function firebasePushConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    firebaseConfig.messagingSenderId &&
    vapidKey,
  );
}

export function hasRegisteredPushDevice(): boolean {
  return typeof window !== "undefined" &&
    notificationPermissionGranted() &&
    window.localStorage.getItem(PUSH_REGISTRATION_KEY) === "1";
}

function notificationPermissionGranted(): boolean {
  return "Notification" in window && Notification.permission === "granted";
}

async function saveRegistration(token: string): Promise<"saved" | "in-use" | "failed"> {
  const { error } = await supabase.functions.invoke("register-push-device", {
    body: { token, platform: "web" },
  });
  if (!error) {
    window.localStorage.setItem(PUSH_REGISTRATION_KEY, "1");
    return "saved";
  }
  // Another account used this browser before: its token cannot be taken over.
  if (error instanceof FunctionsHttpError && error.context.status === 409) return "in-use";

  const details = error instanceof FunctionsHttpError
    ? await error.context.text()
    : error.message;
  console.error("No se pudo guardar el dispositivo para avisos:", details);
  return "failed";
}

let foregroundListenerBound = false;

async function waitForActiveServiceWorker(registration: ServiceWorkerRegistration): Promise<void> {
  if (registration.active) return;
  const worker = registration.installing ?? registration.waiting;
  if (!worker) throw new Error("El trabajador de avisos no está disponible");

  await new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      worker.removeEventListener("statechange", onStateChange);
      reject(new Error("El trabajador de avisos ha tardado demasiado en activarse"));
    }, 20000);
    const finish = (error?: Error) => {
      window.clearTimeout(timeout);
      worker.removeEventListener("statechange", onStateChange);
      if (error) reject(error); else resolve();
    };
    const onStateChange = () => {
      if (worker.state === "activated") finish();
      if (worker.state === "redundant") finish(new Error("El trabajador de avisos fue sustituido"));
    };
    worker.addEventListener("statechange", onStateChange);
    onStateChange();
  });
}

async function registerCurrentDevice(): Promise<PushResult> {
  if (!firebasePushConfigured()) return { status: "not-configured" };
  if (!("Notification" in window) || !(await isSupported())) return { status: "unsupported" };
  if (window.top !== window.self) return { status: "open-in-new-tab" };
  if (Notification.permission !== "granted") return { status: "denied" };

  try {
    const query = new URLSearchParams({
      apiKey: firebaseConfig.apiKey!,
      projectId: firebaseConfig.projectId!,
      appId: firebaseConfig.appId!,
      messagingSenderId: firebaseConfig.messagingSenderId,
    }).toString();
    const serviceWorkerRegistration = await navigator.serviceWorker.register(
      `/firebase-messaging-sw.js?${query}`,
      { scope: MESSAGING_SCOPE },
    );
    await waitForActiveServiceWorker(serviceWorkerRegistration);
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    const messaging = getMessaging(app);
    const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration });
    if (!token) return { status: "denied" };

    if (!foregroundListenerBound) {
      foregroundListenerBound = true;
      onMessage(messaging, (payload) => {
        void showSystemNotification({
          title: payload.data?.title ?? "Surfia",
          body: payload.data?.body ?? "Tienes una nueva alerta de surf.",
          tag: payload.data?.alertId ? `alert-${payload.data.alertId}` : undefined,
          url: payload.data?.path ?? "/alerts",
          registration: serviceWorkerRegistration,
        });
      });
    }

    let saved = await saveRegistration(token);
    if (saved === "in-use") {
      // Drop the previous account's token and register a brand-new one.
      await deleteToken(messaging);
      const freshToken = await getToken(messaging, { vapidKey, serviceWorkerRegistration });
      saved = freshToken ? await saveRegistration(freshToken) : "failed";
    }
    return saved === "saved" ? { status: "registered" } : { status: "storage-error" };
  } catch (error) {
    console.error("No se pudo activar Firebase Messaging:", error instanceof Error ? error.message : "error");
    return { status: "registration-error" };
  }
}

// Must be called from a user gesture: browsers ignore automatic permission prompts.
export async function enablePush(): Promise<PushResult> {
  if (!firebasePushConfigured()) return { status: "not-configured" };
  if (!("Notification" in window) || !(await isSupported())) return { status: "unsupported" };
  if (window.top !== window.self) return { status: "open-in-new-tab" };

  const permission = Notification.permission === "granted"
    ? "granted"
    : await Notification.requestPermission();
  if (permission !== "granted") return { status: "denied" };
  return registerCurrentDevice();
}

// Silent synchronization for users who already granted permission earlier.
export async function syncPushRegistration(): Promise<PushResult> {
  if (typeof window === "undefined" || !notificationPermissionGranted()) return { status: "denied" };
  return registerCurrentDevice();
}
