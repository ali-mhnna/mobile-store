import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "http", hostname: "127.0.0.1" },
      { protocol: "http", hostname: "localhost" },
    ],
    // The API serves uploads from the loopback address; Next 16 refuses private
    // IPs by default, so the optimizer would answer 400 for every product image.
    dangerouslyAllowLocalIP: true,
  },
  // Sanctum authenticates with first-party cookies, so the browser must talk to
  // the API on the page's own origin. Proxying the API through Next keeps the
  // session working whether the app is opened on 127.0.0.1 or localhost.
  async rewrites() {
    const apiOrigin = process.env.API_PROXY_TARGET ?? "http://127.0.0.1:8000";

    return [
      { source: "/api/v1/:path*", destination: `${apiOrigin}/api/v1/:path*` },
      { source: "/sanctum/csrf-cookie", destination: `${apiOrigin}/sanctum/csrf-cookie` },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
