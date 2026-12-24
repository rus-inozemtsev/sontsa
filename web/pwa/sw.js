/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Cache
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FetchEvent/respondWith
 */

/** Identifier of the release, replaced when the file is served. */
const VERSION = "__VERSION__";

/** Address of the interface that this registration serves: the editor for a computer or for a phone. Its page has no user data. */
const ROOT = new URL(self.registration.scope).pathname;

/** Prefix of the caches that belong to this registration. */
const CACHE_PREFIX = `shell${ROOT}-`;

/** Prefixes of the caches that the activation clears. The editor for a computer also owns those of the releases without the interface for phones. */
const CLEARED_PREFIXES =
  ROOT === "/app" ? [CACHE_PREFIX, "shell-"] : [CACHE_PREFIX];

/** Name of the cache of this release. */
const CACHE = `${CACHE_PREFIX}${VERSION}`;

/** Time to wait for the server before the cached shell opens, in milliseconds. */
const NAVIGATION_TIMEOUT = 4000;

/** Statuses of a proxy that cannot reach the server. */
const UNAVAILABLE = [502, 503, 504];

/** Addresses of build files inside the HTML of a page. */
const ASSET_PATTERN = /\/_next\/static\/[^"'\\\s)<>]+/g;

/** Addresses of fonts inside a style sheet. */
const FONT_PATTERN = /url\(["']?([^"')]+\.woff2[^"')]*)["']?\)/g;

/** Checks that a path belongs to the interface of this registration. */
const isEditor = (path) => path === ROOT || path.startsWith(`${ROOT}/`);

/** Finds the fonts of a style sheet and returns their absolute addresses. */
async function findFonts(cache, address) {
  const response = await cache.match(address);
  const styles = await response.text();
  return [...styles.matchAll(FONT_PATTERN)].map(
    ([, font]) => new URL(font, response.url).href,
  );
}

/**
 * Stores the page of the editor and the build files that it uses.
 *
 * - requests the page without cookies
 * - rejects an error and a redirect
 * - finds the build files in the HTML and the fonts in the styles
 * - stores the files and the page
 */
async function storeShell(cache) {
  const response = await fetch(ROOT, {
    cache: "no-store",
    credentials: "omit",
  });
  if (!response.ok || response.redirected) {
    throw new Error("The page of the editor is not available");
  }
  const html = await response.clone().text();
  const files = [...new Set(html.match(ASSET_PATTERN) ?? [])];
  await cache.addAll(files);
  const styles = files.filter((file) => /\.css(\?|$)/.test(file));
  const fonts = await Promise.all(styles.map((file) => findFonts(cache, file)));
  await cache.addAll([...new Set(fonts.flat())]);
  await cache.put(ROOT, response);
}

/**
 * Answers a navigation to the editor.
 *
 * - requests the page from the server
 * - opens the cached shell on a network failure, a timeout or an unavailable server
 * - returns the late answer of the server when there is no shell
 */
async function openPage(request) {
  const network = fetch(request);
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(reject, NAVIGATION_TIMEOUT);
  });
  try {
    const response = await Promise.race([network, timeout]);
    if (!UNAVAILABLE.includes(response.status)) {
      return response;
    }
  } catch {
    // The cached shell opens below.
  } finally {
    clearTimeout(timer);
  }
  const cache = await caches.open(CACHE);
  const shell = await cache.match(ROOT);
  if (shell) {
    network.catch(() => {});
  }
  return shell ?? network;
}

/**
 * Answers a request for a build file.
 *
 * - returns the cached copy
 * - otherwise requests the file and stores a successful answer
 * - logs an error if the answer cannot be stored
 */
async function openAsset(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  const response = await fetch(request);
  if (response.ok) {
    await cache
      .put(request, response.clone())
      .catch((error) => console.error("Failed to store the file:", error));
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then(storeShell));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              (name) =>
                name !== CACHE &&
                CLEARED_PREFIXES.some((prefix) => name.startsWith(prefix)),
            )
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "activate") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(openAsset(request));
    return;
  }
  if (request.mode === "navigate" && isEditor(url.pathname)) {
    event.respondWith(openPage(request));
  }
});
