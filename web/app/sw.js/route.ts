/**
 * @see https://nextjs.org/docs/app/api-reference/directives/use-cache
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/deploymentId
 * @see https://nodejs.org/api/fs.html#fspromisesreadfilepath-options
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";

/** Identifier of a build without a deployment. */
const LOCAL_VERSION = "local";

/** Reads the service worker and writes the identifier of the deployment into it. */
async function readServiceWorker() {
  "use cache";
  cacheLife("max");
  const source = await readFile(join(process.cwd(), "pwa/sw.js"), "utf8");
  const version = process.env.NEXT_DEPLOYMENT_ID || LOCAL_VERSION;
  return source.replace("__VERSION__", version);
}

/** Returns the service worker of the editor. */
export async function GET() {
  return new Response(await readServiceWorker(), {
    headers: { "content-type": "text/javascript; charset=utf-8" },
  });
}
