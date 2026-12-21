import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Points next-intl at src/i18n/request.ts (messages per language).
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Dev only: lets the preview opened at the Mac's LAN address (the "Network"
  // URL next dev prints) use hot reload and dev fonts. Update it if the
  // address changes.
  allowedDevOrigins: ["192.168.150.47"],
  cacheComponents: true,
  // Content images come from Sanity's CDN.
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }] },
  partialPrefetching: true,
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
