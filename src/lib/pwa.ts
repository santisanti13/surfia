const PREVIEW_DOMAIN_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

const PREVIEW_FIRST_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_FIRST_LABEL = /^project--.+-(?:dev|preview)$/;

/**
 * True when the current hostname is a Lovable editor/preview host.
 * The service worker must never take control there: it would keep serving
 * stale HTML and deleted chunks while the user is still editing.
 */
export function isPreviewHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();

  if (host === "lovableproject.com" || host.endsWith(".lovableproject.com")) return true;
  if (host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")) return true;
  if (host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")) return true;

  const suffix = PREVIEW_DOMAIN_SUFFIXES.find((domain) => host.endsWith(domain));
  if (!suffix) return false;

  const firstLabel = host.slice(0, host.length - suffix.length).split(".")[0];
  return PREVIEW_FIRST_LABEL.test(firstLabel) || DEV_FIRST_LABEL.test(firstLabel);
}

/** Single source of truth for "must the app shell service worker stay out?". */
export function shouldRefuseServiceWorker(): boolean {
  if (typeof window === "undefined") return true;
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  if (isPreviewHostname(window.location.hostname)) return true;
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  return false;
}

/** True when Surfia is running as an installed web app (home-screen icon). */
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const standaloneMedia = window.matchMedia?.("(display-mode: standalone)").matches;
  const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return Boolean(standaloneMedia || iosStandalone);
}

export type NotificationState = "unsupported" | "granted" | "denied" | "default";

export function notificationState(): NotificationState {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission as NotificationState;
}

export async function requestNotificationPermission(): Promise<NotificationState> {
  const current = notificationState();
  if (current !== "default") return current;
  try {
    return (await Notification.requestPermission()) as NotificationState;
  } catch {
    return "denied";
  }
}

/**
 * Shows a system pop-up. Uses the service worker registration when one is
 * available because standalone web apps on Android reject `new Notification`.
 */
export async function showSystemNotification(options: {
  title: string;
  body?: string;
  tag?: string;
  url?: string;
  registration?: ServiceWorkerRegistration;
}): Promise<boolean> {
  if (notificationState() !== "granted") return false;

  const path = options.url ?? "/";
  const payload: NotificationOptions = {
    body: options.body ?? "",
    tag: options.tag,
    icon: "/pwa-192x192.png",
    badge: "/pwa-192x192.png",
    data: { url: path, path },
  };

  try {
    const registration = options.registration ?? await navigator.serviceWorker?.getRegistration?.();
    if (registration) {
      await registration.showNotification(options.title, payload);
      return true;
    }
  } catch {
    // Fall back to the constructor below.
  }

  try {
    new Notification(options.title, payload);
    return true;
  } catch {
    return false;
  }
}
