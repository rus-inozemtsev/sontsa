/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/controllerchange_event
 */

/** Address of the editor. */
const APP_PATH = "/app";

/** Message that makes a waiting service worker replace the running one. */
const ACTIVATE_MESSAGE = "activate";

/**
 * Starts the service worker and watches for its new versions.
 *
 * - registers the service worker for the editor
 * - looks for a new version when the page becomes visible
 * - calls the listener when a new version is ready to replace the running one
 * - returns a function that stops the watch
 */
export function watchServiceWorker(
  onReady: (worker: ServiceWorker) => void,
): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const start = async () => {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: APP_PATH,
      updateViaCache: "none",
    });
    const check = () => {
      if (registration.waiting && registration.active && !signal.aborted) {
        onReady(registration.waiting);
      }
    };
    const follow = () =>
      registration.installing?.addEventListener("statechange", check, {
        signal,
      });
    check();
    follow();
    registration.addEventListener("updatefound", follow, { signal });
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "visible") {
          registration.update().catch(() => {});
        }
      },
      { signal },
    );
  };
  if ("serviceWorker" in navigator) {
    start().catch((error) =>
      console.error("Failed to start the service worker:", error),
    );
  }
  return () => controller.abort();
}

/**
 * Replaces the running version with a new one and reloads the page.
 *
 * - reloads the page at once if another tab has already started the new version
 * - otherwise starts it and waits until it controls the page
 */
export function activate(worker: ServiceWorker): void {
  if (worker.state !== "installed") {
    window.location.reload();
    return;
  }
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => window.location.reload(),
    { once: true },
  );
  worker.postMessage(ACTIVATE_MESSAGE);
}
