import PageGuides from "@/components/elements/PageGuides";
import type { ReactNode } from "react";
import PageMotion from "@/components/motion/PageMotion";

/**
 * Wraps an inner page: the two page guides running its full length (drawn
 * on by the intro), the top dotted line 16px down (as on Home) and the
 * page's motion. Sections inside are transparent unless they are stone or
 * photo bands, so the guides show through.
 */
export default function PageShell({ children }: { children: ReactNode }) {
  return (
    <main data-page className="relative w-full overflow-x-clip bg-surface">
      <PageGuides vertical={{ "data-page-intro": true, "data-guide": "v" }} border={{ "data-page-intro": true, "data-guide": "h" }} />
      {children}
      <PageMotion />
    </main>
  );
}
