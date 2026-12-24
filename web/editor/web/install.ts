/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/display-mode
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";

/** Event with which the browser offers to install the app. */
type InstallEvent = Event & { prompt: () => Promise<unknown> };

/** Way to install the app: a system window, or steps for the user in Safari. */
export type InstallWay = "prompt" | "phone" | "mac";

/** Event that opens the system window of the installation. */
let installEvent: InstallEvent | null = null;

/** Way to install the app in this browser. It is null if there is none. */
let way: InstallWay | null = null;

/** Functions that learn about a change of the way. */
const listeners = new Set<() => void>();

/** Saves the way and tells the listeners about it. */
function setWay(value: InstallWay | null): void {
  way = value;
  for (const listener of listeners) {
    listener();
  }
}

/** Finds out how the user installs the app in Safari. */
function findSafariWay(): InstallWay | null {
  const { userAgent, maxTouchPoints } = navigator;
  const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
  if (
    isInstalled ||
    !/Safari/.test(userAgent) ||
    /Chrom|Edg|Firefox/.test(userAgent)
  ) {
    return null;
  }
  if (/iP(hone|ad|od)/.test(userAgent)) {
    return "phone";
  }
  if (!/Macintosh/.test(userAgent)) {
    return null;
  }
  return maxTouchPoints > 0 ? "phone" : "mac";
}

/** Examines the browser and watches its offers to install the app. */
export function watchInstall() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event as InstallEvent;
    setWay("prompt");
  });
  window.addEventListener("appinstalled", () => setWay(null));
  setWay(findSafariWay());
}

/** Adds a callback and returns the function that removes it. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Returns the way to install the app and updates the component when it changes. */
export function useInstallWay() {
  return useSyncExternalStore(subscribe, () => way);
}

/** Opens the system window of the installation. The browser allows it once for each event. */
export async function promptInstall(): Promise<void> {
  const event = installEvent;
  if (event) {
    installEvent = null;
    setWay(null);
    await event.prompt();
  }
}
