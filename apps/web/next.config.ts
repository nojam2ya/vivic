import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  transpilePackages: ['@vivic/editor-core', '@vivic/ui', '@vivic/utils'],
};

export default nextConfig;
