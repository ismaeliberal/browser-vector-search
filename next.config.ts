import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Apply these headers to all routes
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            key: "Cross-Origin-Embedder-Policy",
            value: "require-corp",
          },
        ],
      },
    ];
  },
  webpack: (config, { isServer }) => {
    // Handle SQLite WASM files
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
    };

    if (!isServer) {
      // Enable WebAssembly experiments
      config.experiments = {
        ...config.experiments,
        asyncWebAssembly: true,
      };

      // Configure output for WASM files
      config.output.publicPath = config.output.publicPath || "/_next/";
      config.output.assetModuleFilename = "static/chunks/[name].[hash][ext]";

      // Add rule for WASM files
      config.module.rules.push({
        test: /\.wasm$/,
        type: "asset/resource",
      });
    }

    return config;
  },
};

export default nextConfig;
