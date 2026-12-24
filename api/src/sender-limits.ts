/**
 * @see https://developers.cloudflare.com/fundamentals/reference/http-headers/#cf-connecting-ip
 * @see https://nodejs.org/api/net.html#netisipv6input
 */
import { isIPv6 } from "node:net";

/** Time after which the use of all senders is forgotten, in milliseconds. */
const PERIOD = 24 * 60 * 60 * 1000;

/** Largest number of pictures from one address during the period. */
const MAX_COUNT = 200;

/** Largest total size of the pictures from one address during the period, in bytes. */
const MAX_SIZE = 200 * 1024 * 1024;

/** Number of the groups of an IPv6 address that identify a network. */
const NETWORK_GROUPS = 4;

/** Pictures that one sender has uploaded during the period. */
type Use = { count: number; size: number };

/** Use of the service by the address of the sender. It exists only in memory. */
const uses = new Map<string, Use>();

/** Time when the current period started. */
let startedAt = Date.now();

/**
 * Finds the network of an IPv6 address.
 *
 * - restores the omitted groups of zeros
 * - keeps the groups of the network
 */
function findNetwork(address: string): string {
  const [head = "", tail] = address.split("::");
  const left = head.split(":").filter(Boolean);
  const right = tail?.split(":").filter(Boolean) ?? [];
  const zeros = Array.from(
    { length: 8 - left.length - right.length },
    () => "0",
  );
  return [...left, ...(tail === undefined ? [] : zeros), ...right]
    .slice(0, NETWORK_GROUPS)
    .map((group) => Number.parseInt(group, 16).toString(16))
    .join(":");
}

/**
 * Returns the address by which the limits recognize the sender of a request.
 *
 * - takes the address that Cloudflare reports
 * - replaces an IPv6 address with its network
 * - returns an empty text for a request that has not passed through Cloudflare
 */
function findSender(request: Request): string {
  const address = request.headers.get("cf-connecting-ip") ?? "";
  return isIPv6(address) ? findNetwork(address) : address;
}

/** Forgets the use of all senders when the period is over. */
export function forgetSenders(): void {
  if (Date.now() - startedAt >= PERIOD) {
    uses.clear();
    startedAt = Date.now();
  }
}

/**
 * Counts one more picture of the sender.
 *
 * - compares the use of the sender with the limits
 * - adds the picture to the use if it fits
 * - tells whether the picture is allowed
 */
export function takeUpload(request: Request, pictureSize: number): boolean {
  forgetSenders();
  const sender = findSender(request);
  const { count, size } = uses.get(sender) ?? { count: 0, size: 0 };
  if (count >= MAX_COUNT || size + pictureSize > MAX_SIZE) {
    return false;
  }
  uses.set(sender, { count: count + 1, size: size + pictureSize });
  return true;
}
