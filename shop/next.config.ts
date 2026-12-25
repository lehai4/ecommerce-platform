import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo has other lockfiles above this folder
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
};

export default nextConfig;
