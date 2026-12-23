"use client";

import type { InputProps } from "sanity";
import { setEditLanguage, useEditLanguage } from "../language";
import { LOCALES } from "../schemaTypes/localized";
import { Switch } from "./shell/Switch";

/** RO / EN: turns every form, and the page in the editor, to that language. */
export function EditLanguageSwitch() {
  const language = useEditLanguage();
  return (
    <Switch
      label="Language being edited"
      options={LOCALES.map((l) => ({
        label: l.id.toUpperCase(),
        title: l.title,
        selected: language === l.id,
        onSelect: () => setEditLanguage(l.id),
      }))}
    />
  );
}

/** Every document's form starts with the switch, which stays in view while scrolling. Pages have it in the bar above (PageBar). */
export function FormWithLanguage(props: InputProps) {
  if (props.path.length > 0) return props.renderDefault(props);
  // After the fields in the page, shown above them: Sanity focuses the first control of a form it opens
  return (
    <div className="admin-form">
      <div>{props.renderDefault(props)}</div>
      <div className="admin-form-bar">
        <EditLanguageSwitch />
      </div>
    </div>
  );
}
