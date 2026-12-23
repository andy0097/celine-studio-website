"use client";

import type { MouseEvent } from "react";
import { useWorkspace } from "sanity";
import { useRouter, useRouterState } from "sanity/router";
import type { NavEntry } from "../../navigation";

const documentPath = (entry: NavEntry) => `/${entry.tool}${entry.document ? `/${entry.document}` : ""}`;

/** Where the editor is, and links that go somewhere else without reloading the admin. */
export function useNav() {
  const router = useRouter();
  const { basePath } = useWorkspace();
  const base = basePath === "/" ? "" : basePath;
  const here = decodeURIComponent(useRouterState((state) => router.resolvePathFromState(state)).slice(base.length).split("?")[0]);

  const pathTo = (entry: NavEntry) => `${base}${documentPath(entry)}${entry.field ? `,path=${entry.field}` : ""}`;

  return {
    /** The entry's tool, and its document if it has one, are open. */
    isOpen(entry: NavEntry) {
      const path = documentPath(entry);
      return here === path || [",", "/", ";"].some((end) => here.startsWith(path + end));
    },
    /** The part of the open document its form is on, e.g. "seo". */
    field: here.match(/,path=(\w+)/)?.[1],
    /** The entry's exact address is open, whatever tab its form shows. */
    isAt: (entry: NavEntry) => base + here === pathTo(entry),
    linkTo(entry: NavEntry) {
      const path = pathTo(entry);
      return {
        href: path,
        onClick(event: MouseEvent) {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          router.navigateUrl({ path });
        },
      };
    },
  };
}
