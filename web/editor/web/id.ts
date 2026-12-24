/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues
 */

/** Number of random bytes in an identifier. */
const ID_LENGTH = 16;

/** Creates a random identifier. Works on a page with and without a secure connection. */
export function createId() {
  const bytes = crypto.getRandomValues(new Uint8Array(ID_LENGTH));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}
