import type { ReactNode } from "react";

/** Stone chip for tags (RESIDENTIAL, ORADEA). */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="type-label bg-surface-alt px-space-xs py-space-2xs">{children}</span>;
}

/** FIG. label: type-fig in transparent ink, with nothing behind it. */
export function Fig({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`type-fig text-ink-muted ${className}`}>{children}</span>;
}

/**
 * The caption under an image: "FIG. 01 — Kitchen, oak arch", or only the
 * number while the image has no text. The number always comes from the page,
 * so one typed into the caption itself is left out.
 */
export function Caption({
  number,
  text,
  className = "",
  ...rest
}: { number: number; text?: string | null; className?: string } & Record<`data-${string}`, string | boolean>) {
  const own = text?.replace(/^\s*FIG\.\s*\d+\s*(—\s*)?/i, "");
  return (
    <figcaption {...rest} className={className}>
      <Fig>{`FIG. ${String(number).padStart(2, "0")}${own ? ` — ${own}` : ""}`}</Fig>
    </figcaption>
  );
}
