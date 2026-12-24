import type { SharedLink, Snapshot } from "@/editor/host";
import { createStore } from "@/editor/store";

/** Time when the last shared link stops working, or null if there is nothing to show. */
export const linkExpirationStore = createStore<string | null>(null);

/** Shows until when a new link works, and hides the previous message if the link has no time limit. */
export function announceLink({ expiresAt }: SharedLink) {
  linkExpirationStore.set(expiresAt);
}

/** Returns the link to a shared picture, or null if there is none or it does not work any more. */
export function getActiveLink(
  { link, linkExpiresAt }: Pick<Snapshot, "link" | "linkExpiresAt">,
  now = Date.now(),
) {
  const isExpired = linkExpiresAt !== null && Date.parse(linkExpiresAt) <= now;
  return isExpired ? null : link;
}
