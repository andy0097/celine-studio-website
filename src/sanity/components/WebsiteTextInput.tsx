"use client";

import { Stack, Text, TextArea } from "@sanity/ui";
import type { FormEvent } from "react";
import { set, unset, type ObjectInputProps } from "sanity";
import { useEditLanguage } from "../language";

/** One of the site's own words, with the built-in text in grey while nothing is written. */
export function WebsiteTextInput(props: ObjectInputProps) {
  const language = useEditLanguage();
  const value = (props.value as Record<string, string | undefined> | undefined)?.[language] ?? "";
  const builtIn = (props.schemaType.options as unknown as { defaults: Record<string, string> }).defaults[language];

  const onChange = (event: FormEvent<HTMLTextAreaElement>) => {
    const next = event.currentTarget.value;
    props.onChange(next ? set(next, [language]) : unset([language]));
  };
  return (
    <Stack gap={2}>
      <TextArea
        id={props.id}
        rows={builtIn.length > 60 ? 3 : 1}
        value={value}
        placeholder={builtIn}
        readOnly={props.readOnly}
        onChange={onChange}
      />
      {value && value !== builtIn && (
        <Text size={1} muted>
          Built-in text: “{builtIn}”
        </Text>
      )}
    </Stack>
  );
}
