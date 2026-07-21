import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 1. Keep the standard devIndicators configuration
  devIndicators: {
    position: 'bottom-right',
  },
  turbopack: {
    root: __dirname,
    rules: {},
  },
  allowedDevOrigins: ['172.30.139.143'],
};

export default nextConfig;
