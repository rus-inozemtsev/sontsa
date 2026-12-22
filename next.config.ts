/**
 * @see https://www.fumadocs.dev/docs/mdx/next
 */
import { createMDX } from "fumadocs-mdx/next";
import withRspack from "next-rspack";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
};

const withMDX = createMDX();

export default withRspack(withMDX(nextConfig));
