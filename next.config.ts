import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Points next-intl at src/i18n/request.ts (messages per language).
const withNextIntl = createNextIntlPlugin();

/** The admin's own address, once it has one (README, "The admin at its own address"). */
const adminUrl = process.env.NEXT_PUBLIC_ADMIN_URL?.replace(/\/$/, "");
const adminOrigin = adminUrl?.startsWith("http") ? new URL(adminUrl).origin : undefined;

const nextConfig: NextConfig = {
  // Dev only: lets the preview opened at the Mac's LAN address (the "Network"
  // URL next dev prints) use hot reload and dev fonts. Update it if the
  // address changes.
  allowedDevOrigins: ["192.168.150.47"],
  cacheComponents: true,
  // Content images come from Sanity's CDN.
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }] },
  partialPrefetching: true,
  redirects: async () => (adminOrigin ? [{ source: "/admin/:path*", destination: `${adminUrl}/:path*`, permanent: false }] : []),
  // The admin's screens call /api/admin with the editor's own Sanity token
  headers: async () =>
    adminOrigin
      ? [
          {
            source: "/api/admin/:path*",
            headers: [
              { key: "Access-Control-Allow-Origin", value: adminOrigin },
              { key: "Access-Control-Allow-Methods", value: "GET, POST, PATCH, DELETE, OPTIONS" },
              { key: "Access-Control-Allow-Headers", value: "Authorization, Content-Type" },
              { key: "Vary", value: "Origin" },
            ],
          },
        ]
      : [],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
