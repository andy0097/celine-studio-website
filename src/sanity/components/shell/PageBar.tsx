"use client";

import { useState } from "react";
import type { NavEntry } from "../../navigation";
import { EditLanguageSwitch } from "../LanguageSwitch";
import { Switch } from "./Switch";
import { useNav } from "./useNav";

/** Above a page's form: its content or its SEO, in Romanian or English. */
export function PageBar({ page, children }: { page: NavEntry; children: React.ReactNode }) {
  const { field, linkTo } = useNav();
  const [seo, setSeo] = useState(field === "seo");
  // The address loses the field while nothing in the form is selected: the form stays where it was, and so does the switch
  if (field && (field === "seo") !== seo) setSeo(field === "seo");

  return (
    <div className="admin-page" data-part={seo ? "seo" : "content"}>
      <div className="admin-page-bar">
        <Switch
          label={`Part of ${page.title} being edited`}
          options={page.parts!.map((part) => ({ label: part.title, selected: (part.field === "seo") === seo, ...linkTo(part) }))}
        />
        <EditLanguageSwitch />
      </div>
      <div className="admin-page-form">{children}</div>
    </div>
  );
}
