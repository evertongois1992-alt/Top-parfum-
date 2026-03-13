import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "fimgs.net" },
      { protocol: "https", hostname: "*.fimgs.net" },
      { protocol: "https", hostname: "fragrantica.com" },
      { protocol: "https", hostname: "*.fragrantica.com" },
      { protocol: "https", hostname: "fhqjwuijlgrbduxjbtsl.supabase.co" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

export default nextConfig;
