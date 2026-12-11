import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['10.122.237.228', 'localhost'], // <-- Add your phone's IP here
  experimental: {
    instantInsights: {
      validationLevel: 'manual-warning',
    },
  },
};

export default nextConfig;