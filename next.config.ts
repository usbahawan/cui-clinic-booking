import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Slot dates move every day, so an ISR page that nobody opened for an hour is rebuilt before it is shown.
  expireTime: 3600,
  // booking-api has its own lockfile, so say clearly which folder is the app root.
  outputFileTracingRoot: __dirname,
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
};

export default nextConfig;
