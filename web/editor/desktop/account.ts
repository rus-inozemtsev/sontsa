/**
 * @see https://v2.tauri.app/develop/calling-rust/
 */
import { invoke } from "@tauri-apps/api/core";
import { createStore, useStore } from "@/editor/store";

/** Name and email of the signed-in user. */
export type Account = { name: string | null; email: string };

/** Account that was loaded last, or null if the user is not signed in. */
const accountStore = createStore<Account | null>(null);

/** Loads the saved account. */
export async function loadAccount() {
  accountStore.set(await invoke<Account | null>("get_account"));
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
