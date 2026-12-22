"use client";

import { SparklesIcon } from "@sanity/icons/Sparkles";
import { Button, Flex, Stack } from "@sanity/ui";
import { useFormValue, type ObjectInputProps } from "sanity";
import { useOpenDrawing } from "../tools/drawing/open";

/** The image's drawing: upload one, or make it from the photo in the drawing generator. */
export function DrawingInput(props: ObjectInputProps) {
  const openDrawing = useOpenDrawing();
  const id = useFormValue(["_id"]) as string | undefined;
  const photo = useFormValue(["image", "asset", "_ref"]) as string | undefined;
  const drawing = (props.value as { asset?: unknown } | undefined)?.asset;
  return (
    <Stack gap={3}>
      {props.renderDefault(props)}
      {id && photo && (
        <Flex>
          <Button mode="ghost" icon={SparklesIcon} text={drawing ? "Make another drawing" : "Make a drawing from the photo"} disabled={props.readOnly} onClick={() => openDrawing(id)} />
        </Flex>
      )}
    </Stack>
  );
}
