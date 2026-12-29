/**
 * @see https://www.fumadocs.dev/docs/mdx/next
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/headers
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security
 * @see https://nextjs.org/docs/app/guides/static-exports
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/pageExtensions
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/webpack
 * @see https://rspack.rs/plugins/webpack/split-chunks-plugin#splitchunksminchunks
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites
 */
import { createMDX } from "fumadocs-mdx/next";
import withRspack from "next-rspack";
import { PHONE_PATTERN } from "./lib/phone";
import { EDITOR_PATH, MOBILE_PATH } from "./lib/site";

import type { NextConfig } from "next";

/** Puts the packages of one page into the scripts of this page, and only the shared ones into the common script. */
const splitPackages: NextConfig["webpack"] = (config) => {
  const { lib } = config.optimization.splitChunks?.cacheGroups ?? {};
  if (lib) {
    lib.minChunks = 2;
  }
  return config;
};

/** Settings of the site. */
const website: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  webpack: splitPackages,
  rewrites: () => [
    {
      source: "/stats/:path(script.js|api/send)",
      destination: "http://umami-web:3000/:path",
    },
  ],
  redirects: () => [
    {
      source: EDITOR_PATH,
      has: [
        {
          type: "header",
          key: "user-agent",
          value: `.*(?:${PHONE_PATTERN}).*`,
        },
      ],
      missing: [{ type: "header", key: "sec-fetch-dest", value: "empty" }],
      destination: MOBILE_PATH,
      permanent: false,
    },
    ...["", "/be", "/ru"].map((prefix) => ({
      source: `${prefix}/docs/:path*`,
      destination: `https://plotno.by${prefix}/docs/sontsa/:path*`,
      permanent: true,
    })),
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/:path+", destination: "/:path+", permanent: true },
  ],
  headers: () => [
    {
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=63072000" },
      ],
    },
    ...[EDITOR_PATH, MOBILE_PATH].map((source) => ({
      source,
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        {
          key: "Content-Security-Policy",
          value: "worker-src 'self'; manifest-src 'self'",
        },
      ],
    })),
    {
      source: "/sw.js",
      headers: [{ key: "Cache-Control", value: "private, no-cache" }],
    },
  ],
};

/** Settings of the editor inside the desktop app: static files made from the pages with their own extension. */
const desktop: NextConfig = {
  output: "export",
  distDir: "desktop",
  pageExtensions: ["app.tsx", "app.ts"],
  reactCompiler: true,
};

const withMDX = createMDX();

export default process.env.SONTSA_TARGET === "desktop"
  ? withRspack(desktop)
  : withRspack(withMDX(website));
