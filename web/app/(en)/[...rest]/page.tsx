/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes#catch-all-segments
 */
import { notFound } from "next/navigation";

/** Shows the "not found" page of the language for an address without a page. */
export default function Page() {
  notFound();
}
