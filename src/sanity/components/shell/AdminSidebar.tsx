"use client";

import { ChevronUpIcon } from "@sanity/icons/ChevronUp";
import { LeaveIcon } from "@sanity/icons/Leave";
import { SearchIcon } from "@sanity/icons/Search";
import { Menu, MenuButton, MenuItem } from "@sanity/ui/menu";
import { useContext, useEffect, useState } from "react";
import { SearchPopover, SearchProvider, useClient, useColorSchemeSetValue, useCurrentUser, usePerspective, UserAvatar, useWorkspace } from "sanity";
import { NavbarContext } from "sanity/_singletons";
import { useRouterState } from "sanity/router";
import { apiVersion } from "../../env";
import { AREAS, GROUPS, type NavArea, type NavEntry } from "../../navigation";
import { FONT_URL, themeVariables } from "../../theme";
import { Business } from "./Business";
import { GreenhouseLogo } from "./GreenhouseLogo";
import "./shell.css";
import { useNav } from "./useNav";

/**
 * Left of every screen: the customer, under a small Greenhouse logo that only
 * says whose platform this is; search; the navigation in groups, with the open
 * area's entries under it; and the account.
 */
export function AdminSidebar() {
  const tool = useRouterState((state) => state.tool as string | undefined);
  const counts = useCounts(tool);
  const setScheme = useColorSchemeSetValue();

  // Always light. The site's own /admin starts that way; this covers the admin at its own address
  useEffect(() => {
    if (setScheme) setScheme("light");
  }, [setScheme]);

  return (
    <aside className="admin-side">
      <link rel="stylesheet" href={FONT_URL} />
      <style>{themeVariables}</style>
      <div className="admin-head">
        <GreenhouseLogo className="admin-greenhouse" />
        <Business />
        <Search />
      </div>

      <nav aria-label="Main" className="admin-main">
        {GROUPS.map((group) => (
          <div key={group.title ?? "home"} className="admin-group" role="group" aria-label={group.title}>
            {group.title && (
              <span className="admin-group-name" aria-hidden="true">
                {group.title}
              </span>
            )}
            {group.areas.map((area) => (
              <Area key={area.title} area={area} tool={tool} counts={counts} />
            ))}
          </div>
        ))}
      </nav>

      <div className="admin-foot">
        <Account />
      </div>
    </aside>
  );
}

function Area({ area, tool, counts }: { area: NavArea; tool?: string; counts: Record<string, number> }) {
  const { isOpen } = useNav();
  const current = area.entries.some((e) => e.tool === tool);
  const nested = current && !area.spread && area.entries.length > 1;
  return (
    <>
      <AreaLink
        entry={{ ...area.entries[0], title: area.title, icon: area.icon }}
        current={current ? (nested ? "true" : "page") : undefined}
        // Phones have no room for its entries: there the area stands for them
        only={area.spread ? "phone" : undefined}
      />
      {area.spread && area.entries.map((e) => <AreaLink key={e.title} entry={e} current={isOpen(e) ? "page" : undefined} only="wide" />)}
      {nested && <Entries area={area} counts={counts} />}
    </>
  );
}

function AreaLink({ entry, current, only }: { entry: NavEntry; current?: "true" | "page"; only?: "phone" | "wide" }) {
  const { linkTo } = useNav();
  return (
    <a className="admin-area" title={entry.title} data-tool={entry.tool} data-only={only} aria-current={current} {...linkTo(entry)}>
      {entry.icon && <entry.icon />}
      <span className="admin-label">{entry.title}</span>
    </a>
  );
}

/** The second navigation: what is inside the open area. */
export function Entries({ area, counts }: { area: NavArea; counts?: Record<string, number> }) {
  const { isOpen, linkTo } = useNav();
  return (
    <nav aria-label={area.title} className="admin-second">
      {area.entries.map((entry) => (
        <a key={entry.title} className="admin-entry" aria-current={isOpen(entry) ? "page" : undefined} {...linkTo(entry)}>
          <span className="admin-label">{entry.title}</span>
          {counts?.[entry.tool] !== undefined && entry.count && (
            <span className="admin-count" data-todo={(entry.todo && counts[entry.tool] > 0) || undefined}>
              {counts[entry.tool]}
            </span>
          )}
        </a>
      ))}
    </nav>
  );
}

/** How many documents each counted entry has, read again whenever another screen opens. */
function useCounts(tool: string | undefined) {
  const client = useClient({ apiVersion });
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    const counted = AREAS.flatMap((a) => a.entries).filter((e) => e.count);
    client
      .withConfig({ perspective: "drafts" })
      .fetch<Record<string, number>>(`{${counted.map((e) => `"${e.tool}": count(*[${e.count}])`).join(", ")}}`)
      .then(setCounts, () => undefined);
  }, [client, tool]);
  return counts;
}

/** Sanity's own search over all content (⌘K), opened from a wide field. */
function Search() {
  const { searchOpen, onSearchOpenChange } = useContext(NavbarContext);
  const { perspectiveStack } = usePerspective();
  const mac = typeof navigator !== "undefined" && /Mac|iP(hone|ad)/.test(navigator.platform);

  return (
    <>
      <button type="button" className="admin-search" onClick={() => onSearchOpenChange(true)} aria-label="Search">
        <SearchIcon />
        <span className="admin-label">Search</span>
        <kbd className="admin-keys">{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <SearchProvider>
        <SearchPopover
          open={searchOpen}
          onOpen={() => onSearchOpenChange(true)}
          onClose={() => onSearchOpenChange(false)}
          previewPerspective={perspectiveStack}
        />
      </SearchProvider>
    </>
  );
}

function Account() {
  const user = useCurrentUser();
  const { auth } = useWorkspace();
  if (!user) return null;

  return (
    <MenuButton
      id="admin-account"
      button={
        <button type="button" className="admin-account" aria-label={`Account: ${user.name}`}>
          <UserAvatar user={user.id} size={1} />
          <span className="admin-label">{user.name}</span>
          <ChevronUpIcon />
        </button>
      }
      menu={<Menu>{auth.logout && <MenuItem icon={LeaveIcon} text="Sign out" onClick={() => auth.logout?.()} />}</Menu>}
      popover={{ placement: "top-start", portal: true }}
    />
  );
}
