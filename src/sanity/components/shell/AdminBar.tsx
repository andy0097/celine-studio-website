"use client";

import { CogIcon } from "@sanity/icons/Cog";
import { LaunchIcon } from "@sanity/icons/Launch";
import { LeaveIcon } from "@sanity/icons/Leave";
import { SearchIcon } from "@sanity/icons/Search";
import { Card } from "@sanity/ui";
import { Menu, MenuButton, MenuDivider, MenuItem } from "@sanity/ui/menu";
import { useContext, useEffect } from "react";
import { SearchPopover, SearchProvider, useColorSchemeSetValue, useCurrentUser, usePerspective, UserAvatar, useWorkspace } from "sanity";
import { NavbarContext } from "sanity/_singletons";
import { useRouterState } from "sanity/router";
import { siteUrl } from "../../env";
import { SETTINGS } from "../../navigation";
import { greyVariables } from "../../theme";
import { EditLanguageSwitch } from "../LanguageSwitch";
import { GreenhouseLogo } from "./GreenhouseLogo";
import "./shell.css";
import { useNav } from "./useNav";

const HOME = { title: "Home", tool: "home" };

/** The top bar: Greenhouse and the customer it looks after, search, then language, settings and account. */
export function AdminBar() {
  const { title } = useWorkspace();
  const { isOpen, linkTo } = useNav();
  const onPage = useRouterState((state) => state.tool === "pages");
  const setScheme = useColorSchemeSetValue();

  // Always light. The site's own /admin starts that way; this covers the admin at its own address
  useEffect(() => {
    if (setScheme) setScheme("light");
  }, [setScheme]);

  return (
    <Card tone="transparent" flex="none">
      <style>{greyVariables}</style>
      <div className="admin-bar">
        <a className="admin-brand" {...linkTo(HOME)} aria-label={`Greenhouse, ${title}: home`}>
          <GreenhouseLogo className="admin-logo" />
          <span className="admin-customer">{title}</span>
        </a>
        <Search />
        <div className="admin-actions">
          {/* A page has it above its form */}
          {!onPage && <EditLanguageSwitch />}
          <a
            className="admin-action"
            {...linkTo(SETTINGS)}
            aria-label={SETTINGS.title}
            title={SETTINGS.title}
            aria-current={isOpen(SETTINGS) ? "page" : undefined}
          >
            <CogIcon />
          </a>
          <Account />
        </div>
      </div>
    </Card>
  );
}

/** Sanity's own search over all content (⌘K), opened from a wide field. */
function Search() {
  const { searchOpen, onSearchOpenChange } = useContext(NavbarContext);
  const { perspectiveStack } = usePerspective();
  const mac = typeof navigator !== "undefined" && /Mac|iP(hone|ad)/.test(navigator.platform);

  return (
    <div className="admin-search-slot">
      <button type="button" className="admin-search" onClick={() => onSearchOpenChange(true)} aria-label="Search">
        <SearchIcon />
        <span className="admin-search-text">Search</span>
        <kbd className="admin-keys">{mac ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      <SearchProvider>
        <SearchPopover
          open={searchOpen}
          onOpen={() => onSearchOpenChange(true)}
          onClose={() => onSearchOpenChange(false)}
          previewPerspective={perspectiveStack}
        />
      </SearchProvider>
    </div>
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
        </button>
      }
      menu={
        <Menu>
          <MenuItem as="a" href={siteUrl || "/"} target="_blank" rel="noreferrer" icon={LaunchIcon} text="View website" />
          {auth.logout && (
            <>
              <MenuDivider />
              <MenuItem icon={LeaveIcon} text="Sign out" onClick={() => auth.logout?.()} />
            </>
          )}
        </Menu>
      }
      popover={{ placement: "bottom-end", portal: true }}
    />
  );
}
