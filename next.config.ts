import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    API_BASE_URL: process.env.API_BASE_URL,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
   reactStrictMode: true,
  experimental: {
    reactCompiler: false,
  }
};

export default nextConfig;
