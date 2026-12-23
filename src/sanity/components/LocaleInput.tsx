"use client";

import { Stack, Text } from "@sanity/ui";
import { MemberField, type FieldProps, type ObjectInputProps } from "sanity";
import { useEditLanguage } from "../language";

/** The language name is already on the switch, so the inner field shows only its input. */
const bare = (props: Omit<FieldProps, "renderDefault">) => <>{props.children}</>;

/**
 * A translatable field, in the language the switch is on. An English field
 * that is still empty says what the site shows meanwhile: the Romanian text.
 */
export function LocaleInput(props: ObjectInputProps) {
  const language = useEditLanguage();
  const { members, value, renderInput, renderItem, renderPreview, renderBlock, renderInlineBlock, renderAnnotation } = props;
  const member = members.find((m) => m.kind === "field" && m.name === language);
  const romanian = (value as { ro?: unknown } | undefined)?.ro;
  const english = (value as { en?: unknown } | undefined)?.en;
  const missing = language === "en" && !english && typeof romanian === "string" && romanian.trim();

  if (!member || member.kind !== "field") return props.renderDefault(props);
  return (
    <Stack gap={2}>
      <MemberField
        member={member}
        renderInput={renderInput}
        renderField={bare}
        renderItem={renderItem}
        renderPreview={renderPreview}
        renderBlock={renderBlock}
        renderInlineBlock={renderInlineBlock}
        renderAnnotation={renderAnnotation}
      />
      {missing && (
        <Text size={1} muted>
          Not translated yet. The English site shows: “{romanian.length > 140 ? `${romanian.slice(0, 140)}…` : romanian}”
        </Text>
      )}
    </Stack>
  );
}
