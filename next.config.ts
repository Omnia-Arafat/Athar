import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Addresses outside both languages have no layout of their own: see src/app/global-not-found.tsx.
  // One worker is as quick for so few pages, and lets small hosts build without running out of memory.
  experimental: { globalNotFound: true, cpus: 1, webpackMemoryOptimizations: true },
  /**
   * Browser files get names without brackets: webpack names them after their route ("app/[locale]/(site)/page"), and
   * some hosts' front servers (Hostinger) encode "(" on the way, so the file is not found and the page cannot start.
   */
  webpack(config, { dev, isServer }) {
    if (!dev && !isServer)
      config.output.filename = ({ chunk }: { chunk?: { name?: string } }) =>
        `static/chunks/${(chunk?.name ?? "chunk").replace(/[()[\]]/g, "_")}-[contenthash].js`;
    return config;
  },
  turbopack: {},
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/:folder(hoopoe|icons)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      },
    ];
  },
};

export default nextConfig;
