// client/next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `https://two2bce1728-luganodes-endpoint.onrender.com/:path*`,
      },
    ];
  },
};

export default nextConfig;
