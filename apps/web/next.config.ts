import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@imperio/shared-types"],
};

export default nextConfig;
