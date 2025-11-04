import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  // Run environment validation in webpack
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Import startup validation to run during server build
      config.externals = config.externals || [];
      config.externals.push({
        './lib/startup': 'commonjs ./lib/startup'
      });
    }
    return config;
  },
};

export default nextConfig;
