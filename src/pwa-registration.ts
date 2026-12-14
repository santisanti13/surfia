import { shouldRefuseServiceWorker } from "@/lib/pwa";

const APP_SERVICE_WORKER = "/sw.js";

function targetsAppServiceWorker(registration: ServiceWorkerRegistration): boolean {
  const scripts = [registration.active?.scriptURL, registration.installing?.scriptURL, registration.waiting?.scriptURL];
  return scripts.some((url) => Boolean(url && url.endsWith(APP_SERVICE_WORKER)));
}

async function unregisterAppServiceWorkers(): Promise<void> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      registrations.filter(targetsAppServiceWorker).map((registration) => registration.unregister()),
    );
  } catch {
    // Nothing to clean up.
  }
}

/**
 * Registers the generated app-shell worker only on real deployments.
 * In dev, in the Lovable preview, inside an iframe, or with ?sw=off it
 * unregisters any existing one instead so the preview never goes stale.
 */
export async function registerAppServiceWorker(): Promise<void> {
  if (shouldRefuseServiceWorker()) {
    await unregisterAppServiceWorkers();
    return;
  }

  try {
    const { registerSW } = await import("virtual:pwa-register");
    registerSW({ immediate: true });
  } catch {
    // The build did not emit a worker; the app keeps working without it.
  }
}
