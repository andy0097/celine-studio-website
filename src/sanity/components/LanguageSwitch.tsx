"use client";

import { Button, Flex } from "@sanity/ui";
import { setEditLanguage, useEditLanguage } from "../language";
import { LOCALES } from "../schemaTypes/localized";

/** RO / EN, in the top bar: turns every form, and the page in the live preview, to that language. */
export function EditLanguageSwitch() {
  const language = useEditLanguage();
  return (
    <Flex gap={1} align="center" role="group" aria-label="Language being edited">
      {LOCALES.map((l) => (
        <Button
          key={l.id}
          fontSize={1}
          padding={2}
          mode={language === l.id ? "default" : "bleed"}
          aria-pressed={language === l.id}
          title={l.title}
          text={l.id.toUpperCase()}
          onClick={() => setEditLanguage(l.id)}
        />
      ))}
    </Flex>
  );
}
