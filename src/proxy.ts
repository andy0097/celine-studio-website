import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";

/**
 * Language routing: sends visitors to their language, maps translated
 * slugs to the internal pages and remembers the choice in a cookie.
 * (Next.js 16 calls this file proxy.ts; it used to be middleware.ts.)
 */
const visitors = createMiddleware(routing);

/** In the live preview the address alone decides the language, or the editor could never open the Romanian home page from an English browser. */
const preview = createMiddleware({ ...routing, localeDetection: false });

export default function proxy(request: NextRequest) {
  return (request.cookies.has("__prerender_bypass") ? preview : visitors)(request);
}

export const config = {
  // Everything except API routes, Next internals, /admin (the backend, one
  // language) and files with an extension (images, fonts, robots.txt…).
  matcher: ["/((?!api|_next|_vercel|admin|.*\\..*).*)"],
};
