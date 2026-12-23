"use client";

import { Button, Flex } from "@sanity/ui";
import { set, unset, type StringInputProps } from "sanity";
import tokens from "../../../design-system/tokens.json";

const colour = (name: string) => tokens.color.tokens.find((t) => t.name === name)?.value;

/** The brand's section colours (design-system/tokens.json). */
const COLOURS: Record<string, { title: string; value?: string }> = {
  cream: { title: "Cream", value: colour("color-surface") },
  stone: { title: "Stone", value: colour("color-surface-alt") },
  dark: { title: "Dark", value: colour("color-ink") },
};

/** Section background as swatches. Nothing chosen = the colour in the design. */
export function BackgroundInput(props: StringInputProps) {
  const { value, onChange, readOnly, schemaType } = props;
  const list = ((schemaType.options?.list ?? []) as (string | { value?: string })[]).map((o) => (typeof o === "string" ? o : (o.value ?? "")));
  return (
    <Flex gap={2} wrap="wrap">
      <Button mode={value ? "ghost" : "default"} text="As designed" disabled={readOnly} aria-pressed={!value} onClick={() => onChange(unset())} />
      {list.map((name) => (
        <Button
          key={name}
          mode={value === name ? "default" : "ghost"}
          aria-pressed={value === name}
          disabled={readOnly}
          onClick={() => onChange(set(name))}
          text={
            <Flex align="center" gap={2}>
              <span aria-hidden style={{ width: 14, height: 14, borderRadius: 7, border: "1px solid #8888", background: COLOURS[name]?.value }} />
              {COLOURS[name]?.title ?? name}
            </Flex>
          }
        />
      ))}
    </Flex>
  );
}
