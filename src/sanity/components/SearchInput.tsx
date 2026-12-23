"use client";

import { Card, Stack, Text } from "@sanity/ui";
import { useFormValue, type ObjectInputProps } from "sanity";
import { useEditLanguage } from "../language";
import type { SchemaLocale } from "../schemaTypes/localized";

type Localized = { ro?: string; en?: string } | undefined;
const read = (value: unknown, language: SchemaLocale) => {
  const v = value as Localized;
  return (v?.[language] || v?.ro || "").trim();
};
const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

/** How a length reads against what Google shows. */
function advice(length: number, min: number, max: number) {
  if (!length) return "empty, so the page’s own text is used";
  if (length < min) return `${length} characters, a little short (${min} to ${max} is best)`;
  if (length > max) return `${length} characters, Google will cut it (${min} to ${max} is best)`;
  return `${length} characters, a good length`;
}

/** Search & sharing, with the result as Google would show it, in the language being edited. */
export function SearchInput(props: ObjectInputProps) {
  const language = useEditLanguage();
  const doc = useFormValue([]) as Record<string, Record<string, unknown> | undefined> | undefined;
  const seo = props.value as { title?: Localized; description?: Localized; noIndex?: boolean } | undefined;

  const ownTitle = read(seo?.title, language);
  const ownDescription = read(seo?.description, language);
  const pageTitle = read(doc?.hero?.headline ?? doc?.text?.headline ?? doc?.title, language);
  const title = ownTitle || (pageTitle ? `${pageTitle} — Celine Studio` : "Celine Studio");
  const description = ownDescription || read(doc?.hero?.subheadline ?? doc?.lead ?? doc?.summary, language);

  return (
    <Stack gap={5}>
      <Card border radius={2} padding={4}>
        <Stack gap={3}>
          <Text size={1} muted>
            celinestudio.ro{language === "en" ? " › en" : ""}
          </Text>
          <Text size={2} weight="medium" accent>
            {cut(title, 60)}
          </Text>
          <Text size={1} muted>
            {cut(description, 160) || "No description yet."}
          </Text>
        </Stack>
      </Card>
      {seo?.noIndex && (
        <Card tone="caution" padding={3} radius={2} border>
          <Text size={1}>This page is hidden from Google.</Text>
        </Card>
      )}
      <Stack gap={2}>
        <Text size={1} muted>
          Title: {advice(ownTitle.length, 30, 60)}
        </Text>
        <Text size={1} muted>
          Description: {advice(ownDescription.length, 70, 160)}
        </Text>
      </Stack>
      {props.renderDefault(props)}
    </Stack>
  );
}
