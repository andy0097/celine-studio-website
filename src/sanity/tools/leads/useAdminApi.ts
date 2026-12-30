"use client";

import { useCallback } from "react";
import { useClient } from "sanity";
import { apiVersion, siteUrl } from "../../env";

/**
 * fetch() for the site's admin API routes (/api/admin/…), signed with the
 * current Studio user's Sanity token so the route can check who is asking.
 * Needs `auth.loginMethod: "token"` in sanity.config.ts (a cookie login has
 * no token the Studio can hand on).
 */
export function useAdminApi() {
  const client = useClient({ apiVersion });
  return useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const token = client.config().token;
      const res = await fetch(`${siteUrl}/api/admin/${path}`, {
        ...init,
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
      return body as T;
    },
    [client],
  );
}

/** Downloads a file behind an admin API route, which needs the same token a plain link could not send. */
export function useAdminFile() {
  const client = useClient({ apiVersion });
  return useCallback(
    async (path: string, name: string) => {
      const token = client.config().token;
      const res = await fetch(`${siteUrl}/api/admin/${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Request failed (${res.status})`);
      const url = URL.createObjectURL(await res.blob());
      const link = Object.assign(document.createElement("a"), { href: url, download: name });
      link.click();
      URL.revokeObjectURL(url);
    },
    [client],
  );
}
