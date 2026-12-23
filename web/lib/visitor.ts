/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Navigator/maxTouchPoints
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 */

/** Key of the local storage record about the closed cookie notice. */
export const COOKIE_NOTICE_KEY = "cookie-notice";

/** Value that marks the cookie notice as closed. */
export const COOKIE_NOTICE_CLOSED = "closed";

/**
 * Inline script that describes the visitor in the data attributes of the document.
 *
 * - sets `data-os` on an iOS or Android device
 * - sets `data-cookie-notice` if the notice was closed earlier
 */
export const VISITOR_SCRIPT = `(() => {
  const { userAgent, maxTouchPoints } = navigator;
  const { dataset } = document.documentElement;
  if (/Android/.test(userAgent)) {
    dataset.os = "android";
  } else if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) {
    dataset.os = "ios";
  }
  try {
    const notice = localStorage.getItem("${COOKIE_NOTICE_KEY}");
    if (notice) {
      dataset.cookieNotice = notice;
    }
  } catch {}
})()`;
