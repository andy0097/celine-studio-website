"use client";

import { setEditLanguage, useEditLanguage } from "../language";
import { LOCALES } from "../schemaTypes/localized";
import { Switch } from "./shell/Switch";

/** RO / EN: turns every form, and the page in the page editor, to that language. */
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
