"use client";

/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
import { SECONDARY_BUTTON_CLASS } from "@/components/ButtonLink";
import { COOKIE_NOTICE_CLOSED, COOKIE_NOTICE_KEY } from "@/lib/visitor";

/**
 * Hides the cookie notice.
 *
 * - marks the notice as closed on the document
 * - saves the mark in the local storage
 */
function closeNotice() {
  document.documentElement.dataset.cookieNotice = COOKIE_NOTICE_CLOSED;
  localStorage.setItem(COOKIE_NOTICE_KEY, COOKIE_NOTICE_CLOSED);
}

/** Renders the button that closes the cookie notice. */
export function CloseCookieNotice({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={closeNotice}
      className={SECONDARY_BUTTON_CLASS}
    >
      {label}
    </button>
  );
}
