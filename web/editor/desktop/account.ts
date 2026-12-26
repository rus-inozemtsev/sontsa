/**
 * @see https://v2.tauri.app/develop/calling-rust/
 * @see https://v2.tauri.app/plugin/opener/
 */
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { createStore, useStore } from "@/editor/store";

/** Page where the user changes the profile. */
const ACCOUNT_URL = "https://account.plotno.by";

/** Shortest time between two requests of the profile, in milliseconds. */
const REFRESH_INTERVAL = 15 * 60 * 1000;

/** Signed-in user. The picture is a data URL. */
export type Account = { name: string | null; email: string; picture?: string };

/** Account that was loaded last, or null if the user is not signed in. */
const accountStore = createStore<Account | null>(null);

/** Time of the last request of the profile. */
let refreshedAt = -Infinity;

/** Time when the page of the account was opened. */
let pageOpenedAt = -Infinity;

/** Loads the saved account. */
async function loadAccount() {
  accountStore.set(await invoke<Account | null>("get_account"));
}

/**
 * Requests the profile again.
 *
 * - does nothing if the user is not signed in
 * - skips the request if the interval since the last one has not passed
 * - ignores the interval if the page of the account was opened recently
 */
async function refreshAccount() {
  const now = Date.now();
  const isRecent = now - refreshedAt < REFRESH_INTERVAL;
  const isPageRecent = now - pageOpenedAt < REFRESH_INTERVAL;
  if (!accountStore.get() || (isRecent && !isPageRecent)) {
    return;
  }
  refreshedAt = now;
  accountStore.set(await invoke<Account | null>("refresh_account"));
}

/**
 * Keeps the account up to date.
 *
 * - loads the saved account
 * - requests the profile again now and when the window gets the focus
 */
export async function watchAccount() {
  const refresh = () =>
    refreshAccount().catch((error) =>
      console.error("Failed to refresh the account:", error),
    );
  window.addEventListener("focus", refresh);
  await loadAccount();
  await refresh();
}

/** Opens the page of the account in the browser. */
export async function openAccountPage() {
  await openUrl(ACCOUNT_URL);
  pageOpenedAt = Date.now();
}

/** Signs the user in through the browser. Nothing changes if a newer attempt has replaced this one. */
export async function signIn() {
  const next = await invoke<Account | null>("sign_in");
  if (next) {
    accountStore.set(next);
  }
}

/** Signs the user out. */
export async function signOut() {
  await invoke("sign_out");
  accountStore.set(null);
}

/**
 * Returns an access token for the API of the site.
 *
 * - if the user is not signed in — returns null
 * - if the auth service does not accept the saved sign-in any more — updates the account and returns null
 */
export async function getAccessToken(isRenewed: boolean) {
  if (!accountStore.get()) {
    return null;
  }
  const token = await invoke<string | null>("get_access_token", {
    isRenewed,
  });
  if (token === null) {
    await loadAccount();
  }
  return token;
}

/** Returns the account and updates the component when it changes. */
export function useAccount() {
  return useStore(accountStore);
}
