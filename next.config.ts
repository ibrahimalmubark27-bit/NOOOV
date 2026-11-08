import path from "node:path";
import type { NextConfig } from "next";

const projectRoot = path.resolve(process.cwd());

const nextConfig: NextConfig = {
  poweredByHeader: false,

  /**
   * `pg` optionally requires `pg-native` (a native libpq binding that is not
   * installed). When a bundler follows that require it fails the build with:
   *   Module not found: Can't resolve 'pg-native'
   * Keeping these packages external makes Vercel resolve them from node_modules
   * at runtime instead of bundling them.
   */
  serverExternalPackages: ["pg", "pg-native", "pg-pool", "pg-protocol"],

  /**
   * Pin the tracing/module resolution root to this project. Without this, a
   * lockfile in a parent directory can make the builder resolve modules from
   * the wrong workspace root and report spurious "Module not found" errors.
   */
  outputFileTracingRoot: projectRoot,
  turbopack: {
    root: projectRoot,
  },
};

export default nextConfig;
