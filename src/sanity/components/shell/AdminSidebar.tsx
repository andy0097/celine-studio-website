"use client";

import { ChevronUpIcon } from "@sanity/icons/ChevronUp";
import { CogIcon } from "@sanity/icons/Cog";
import { LeaveIcon } from "@sanity/icons/Leave";
import { SearchIcon } from "@sanity/icons/Search";
import { Menu, MenuButton, MenuItem } from "@sanity/ui/menu";
import { useContext, useEffect, useState } from "react";
import { SearchPopover, SearchProvider, useClient, useColorSchemeSetValue, useCurrentUser, usePerspective, UserAvatar, useWorkspace } from "sanity";
import { NavbarContext } from "sanity/_singletons";
import { useRouterState } from "sanity/router";
import { apiVersion } from "../../env";
import { AREAS, SETTINGS, type NavArea } from "../../navigation";
import { themeVariables } from "../../theme";
import { GreenhouseMark } from "./GreenhouseLogo";
import "./shell.css";
import { useNav } from "./useNav";

const HOME = { title: "Home", tool: "home" };

/**
 * Left of every screen: Greenhouse and the customer it looks after, search,
 * the main navigation with the open area's entries under it, settings and account.
 */
export function AdminSidebar() {
  const { title } = useWorkspace();
  const { isOpen, linkTo } = useNav();
  const tool = useRouterState((state) => state.tool as string | undefined);
  const counts = useCounts(tool);
  const setScheme = useColorSchemeSetValue();

  // Always light. The site's own /admin starts that way; this covers the admin at its own address
  useEffect(() => {
    if (setScheme) setScheme("light");
  }, [setScheme]);

  return (
    <aside className="admin-side">
      <style>{themeVariables}</style>
      <div className="admin-head">
        <a className="admin-brand" {...linkTo(HOME)} aria-label={`Greenhouse, ${title}: home`}>
          <GreenhouseMark className="admin-mark" />
          <span className="admin-names">
            <span className="admin-greenhouse">Greenhouse</span>
            <span className="admin-customer">{title}</span>
          </span>
        </a>
        <Search />
      </div>

      <nav aria-label="Main" className="admin-main">
        {AREAS.map((area) => {
          const current = area.entries.some((e) => e.tool === tool);
          const nested = current && area.entries.length > 1;
          return (
            <div key={area.title} className="admin-group">
              <a
                className="admin-area"
                title={area.title}
                aria-current={current ? (nested ? "true" : "page") : undefined}
                {...linkTo(area.entries[0])}
              >
                <area.icon />
                <span className="admin-label">{area.title}</span>
              </a>
              {nested && <Entries area={area} counts={counts} />}
            </div>
          );
        })}
      </nav>

      <div className="admin-foot">
        <a className="admin-area" title={SETTINGS.title} aria-current={isOpen(SETTINGS) ? "page" : undefined} {...linkTo(SETTINGS)}>
          <CogIcon />
          <span className="admin-label">{SETTINGS.title}</span>
        </a>
        <Account />
      </div>
    </aside>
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
