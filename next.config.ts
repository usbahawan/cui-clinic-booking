import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // booking-api has its own lockfile, so say clearly which folder is the app root.
  outputFileTracingRoot: __dirname,
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
};

export default nextConfig;
