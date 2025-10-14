import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination:
          'https://22bce1728-luganodes-endpoint-7gfano033-harsha-kumar-as-projects.vercel.app/:path*',
      },
    ];
  },
};

export default nextConfig;
