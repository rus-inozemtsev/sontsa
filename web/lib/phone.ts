/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Browser_detection_using_the_user_agent#mobile_tablet_or_desktop
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Navigator/maxTouchPoints
 */
import { MOBILE_PATH } from "./site";

/** Pattern of the user agent of a phone. An Android tablet has no "Mobile" in it. */
export const PHONE_PATTERN = "iPhone|iPod|Android.+Mobile";

/** Largest short side of a phone screen in CSS pixels. */
const PHONE_SIZE = 500;

/**
 * Inline script that opens the interface for phones on a phone.
 *
 * - recognizes a phone by its user agent
 * - recognizes an iPhone that requests the pages for a computer by its touch screen and size
 * - keeps the parameters of the address
 */
export const PHONE_SCRIPT = `(() => {
  const { userAgent, maxTouchPoints } = navigator;
  const isSmall = Math.min(screen.width, screen.height) < ${PHONE_SIZE};
  const isDisguised = /Macintosh/.test(userAgent) && maxTouchPoints > 1 && isSmall;
  if (/${PHONE_PATTERN}/.test(userAgent) || isDisguised) {
    location.replace("${MOBILE_PATH}" + location.search);
  }
})()`;
