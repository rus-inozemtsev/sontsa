/**
 * @see https://nextjs.org/docs/app/api-reference/directives/use-cache
 * @see https://nextjs.org/docs/app/api-reference/functions/cacheLife
 */
import { cacheLife } from "next/cache";

/** Returns the current year. The cached value is updated at a regular interval. */
export async function getCurrentYear() {
  "use cache";
  cacheLife("hours");
  return new Date().getFullYear();
}
