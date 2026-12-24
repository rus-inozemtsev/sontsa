/**
 * @see https://www.fumadocs.dev/docs/mdx/next
 * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/redirects
 */
import { createMDX } from "fumadocs-mdx/next";
import withRspack from "next-rspack";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  redirects: () => [
    ...["", "/be", "/ru"].map((prefix) => ({
      source: `${prefix}/docs`,
      destination: prefix || "/",
      permanent: false,
    })),
    { source: "/en", destination: "/", permanent: true },
    { source: "/en/docs", destination: "/", permanent: false },
    { source: "/en/:path+", destination: "/:path+", permanent: true },
  ],
};

const withMDX = createMDX();

export default withRspack(withMDX(nextConfig));
