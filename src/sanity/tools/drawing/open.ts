"use client";

import { useCallback } from "react";
import { useWorkspace } from "sanity";
import { useRouter } from "sanity/router";

/** The image the drawing generator should start on, handed over by a “Make a drawing” button. */
let waiting: string | null = null;

export function takeWaitingPhoto() {
  const id = waiting;
  waiting = null;
  return id;
}

/** Opens the drawing generator on one image of the library. */
export function useOpenDrawing() {
  const router = useRouter();
  const { basePath } = useWorkspace();
  return useCallback(
    (photoId: string) => {
      waiting = photoId.replace(/^drafts\./, "");
      router.navigateUrl({ path: `${basePath === "/" ? "" : basePath}/drawing` });
    },
    [router, basePath],
  );
}
