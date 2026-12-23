"use client";

import { CogIcon } from "@sanity/icons/Cog";
import { DesktopIcon } from "@sanity/icons/Desktop";
import { LaunchIcon } from "@sanity/icons/Launch";
import { LeaveIcon } from "@sanity/icons/Leave";
import { MoonIcon } from "@sanity/icons/Moon";
import { SearchIcon } from "@sanity/icons/Search";
import { SunIcon } from "@sanity/icons/Sun";
import { Card } from "@sanity/ui";
import { Menu, MenuButton, MenuDivider, MenuItem } from "@sanity/ui/menu";
import { useContext } from "react";
import { SearchPopover, SearchProvider, useColorSchemeSetValue, useCurrentUser, usePerspective, UserAvatar, useWorkspace } from "sanity";
import { NavbarContext } from "sanity/_singletons";
import { siteUrl } from "../../env";
import { SETTINGS } from "../../navigation";
import { EditLanguageSwitch } from "../LanguageSwitch";
import { GreenhouseLogo } from "./GreenhouseLogo";
import "./shell.css";
import { useNav } from "./useNav";

const HOME = { title: "Home", tool: "home" };

/** The top bar: Greenhouse and the customer it looks after, search, then language, settings and account. */
export function AdminBar() {
  const { title } = useWorkspace();
  const { isOpen, linkTo } = useNav();

  return (
    <Card tone="transparent" flex="none">
      <div className="admin-bar">
        <a className="admin-brand" {...linkTo(HOME)} aria-label={`Greenhouse, ${title}: home`}>
          <GreenhouseLogo className="admin-logo" />
          <span className="admin-customer">{title}</span>
        </a>
        <Search />
        <div className="admin-actions">
          <EditLanguageSwitch />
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
  const setScheme = useColorSchemeSetValue();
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
          {setScheme && (
            <>
              <MenuDivider />
              <MenuItem icon={SunIcon} text="Light" onClick={() => setScheme("light")} />
              <MenuItem icon={MoonIcon} text="Dark" onClick={() => setScheme("dark")} />
              <MenuItem icon={DesktopIcon} text="Same as this computer" onClick={() => setScheme("system")} />
            </>
          )}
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
