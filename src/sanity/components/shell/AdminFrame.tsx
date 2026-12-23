"use client";

import { Card } from "@sanity/ui";
import type { ActiveToolLayoutProps } from "sanity";
import { AREAS } from "../../navigation";
import { PageBar } from "./PageBar";
import "./shell.css";
import { useNav } from "./useNav";

/** Around every screen: the small main navigation, the open area's own navigation, and the screen on a raised panel. */
export function AdminFrame(props: ActiveToolLayoutProps) {
  const { isOpen, linkTo } = useNav();
  const tool = props.activeTool.name;
  const area = AREAS.find((a) => a.entries.some((e) => e.tool === tool));
  const page = area?.entries.find((e) => e.parts && isOpen(e));
  // A lone document fills the screen: its place in the list is already in the navigation
  const single = tool === "pages" || tool === "settings";

  return (
    <Card tone="transparent" height="fill">
      <div className="admin-frame">
        <nav aria-label="Main" className="admin-main">
          {AREAS.map((a) => (
            <a key={a.title} className="admin-area" title={a.title} aria-current={a === area ? "true" : undefined} {...linkTo(a.entries[0])}>
              <span className="admin-area-icon">
                <a.icon />
              </span>
              {a.title}
            </a>
          ))}
        </nav>
        {area && area.entries.length > 1 && <AreaNav key={area.title} area={area} isOpen={isOpen} linkTo={linkTo} />}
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
      </div>
    </Card>
  );
}

function AreaNav({ area, isOpen, linkTo }: { area: (typeof AREAS)[number] } & Pick<ReturnType<typeof useNav>, "isOpen" | "linkTo">) {
  return (
    <nav aria-label={area.title} className="admin-second">
      <h2 className="admin-second-title">{area.title}</h2>
      {area.entries.map((entry) => (
        <a key={entry.title} className="admin-entry" aria-current={isOpen(entry) ? "page" : undefined} {...linkTo(entry)}>
          {entry.title}
        </a>
      ))}
    </nav>
  );
}
