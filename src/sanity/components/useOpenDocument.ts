"use client";

import { useContext } from "react";
import { useRouter } from "sanity/router";
import { PresentationNavigateContext } from "sanity/_singletons";

/**
 * Opens a document where the editor is working: beside the page in the live
 * preview, or in the document's own list everywhere else.
 */
export function useOpenDocument() {
  const inPreview = useContext(PresentationNavigateContext);
  const router = useRouter();
  return (type: string, id: string) => {
    const published = id.replace(/^drafts\./, "");
    if (inPreview) inPreview(undefined, { type, id: published });
    else router.navigateIntent("edit", { type, id: published });
  };
}
