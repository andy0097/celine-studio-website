"use client";

import { LaunchIcon } from "@sanity/icons/Launch";
import { Card } from "@sanity/ui";
import type { ActiveToolLayoutProps } from "sanity";
import { siteUrl } from "../../env";
import { AREAS, SETTINGS } from "../../navigation";
import { EditLanguageSwitch } from "../LanguageSwitch";
import { Entries } from "./AdminSidebar";
import { PageBar } from "./PageBar";
import "./shell.css";
import { useNav } from "./useNav";

/** Right of the sidebar: a bar that says where you are, and the screen on a white card (Home lays out its own cards). */
export function AdminFrame(props: ActiveToolLayoutProps) {
  const { isOpen } = useNav();
  const tool = props.activeTool.name;
  const area = AREAS.find((a) => a.entries.some((e) => e.tool === tool));
  const entry = area?.entries.find((e) => isOpen(e));
  const page = entry?.parts && entry;
  // A lone document fills the screen: its place in the list is already in the navigation
  const single = tool === "pages" || tool === "settings";
  // A page has the language switch above its form; elsewhere it only matters where content is edited
  const translated = !page && (area?.translated || tool === "settings");
  const Icon = area?.icon;

  return (
    <div className="admin-work">
      <header className="admin-top">
        <div className="admin-crumbs">
          {Icon && <Icon />}
          <span>{area?.title ?? SETTINGS.title}</span>
          {area && area.entries.length > 1 && entry && <span className="admin-crumb">{entry.title}</span>}
        </div>
        <div className="admin-actions">
          {translated && <EditLanguageSwitch />}
          <a className="admin-button" href={siteUrl || "/"} target="_blank" rel="noreferrer">
            <LaunchIcon />
            <span>View website</span>
          </a>
        </div>
      </header>
      {area && area.entries.length > 1 && (
        <div className="admin-row">
          <Entries area={area} />
        </div>
      )}
      {tool === "home" ? (
        <div className="admin-canvas">{props.renderDefault(props)}</div>
      ) : (
        <div className="admin-panel" data-single={single || undefined}>
          <Card height="fill">
            {page ? (
              <PageBar key={page.document} page={page}>
                {props.renderDefault(props)}
              </PageBar>
            ) : (
              props.renderDefault(props)
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
