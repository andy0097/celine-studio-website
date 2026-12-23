import type { ReactNode } from "react";
import PageGuides from "@/components/elements/PageGuides";
import type { Background, SectionFields } from "@/sanity/lib/content-types";

const TONES: Record<Background, string> = { cream: "", stone: "tone-stone", dark: "tone-dark" };

/**
 * Around every section of a page: applies its Settings from Sanity. A hidden
 * section renders nothing. A background recolours everything inside it (the
 * tone utilities in globals.css); without one the section looks as designed.
 * In the live preview it also makes the section itself clickable.
 */
export default function Section({
  data,
  children,
}: {
  data: Pick<SectionFields, "visible" | "background" | "edit"> | null | undefined;
  children: ReactNode;
}) {
  if (data?.visible === false) return null;
  const { background, edit } = data ?? {};
  if (!background) return edit ? <div data-section data-sanity={edit}>{children}</div> : children;
  return (
    <div
      data-section
      data-sanity={edit}
      data-tone={background === "dark" ? "dark" : undefined}
      className={`relative bg-surface text-ink ${TONES[background]}`}
    >
      {/* The page's guides are behind this background, so they are drawn again on it */}
      <PageGuides />
      {children}
    </div>
  );
}
