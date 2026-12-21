import type { CSSProperties } from "react";
import { DimensionLine } from "@/components/ui/drawing";
import Lines from "@/components/ui/Lines";

/*
 * Where the capitals start and the baseline sits inside a type-headline line,
 * so the construction lines touch the letters at every size.
 */
const CAP = "0.2em";
const BASELINE = "0.91em";

/** A hairline at the cap height and one at the baseline of every line of text. */
const LINES_MASK = `repeating-linear-gradient(to bottom, transparent 0 ${CAP}, #000 ${CAP} calc(${CAP} + var(--stroke-hairline)), transparent calc(${CAP} + var(--stroke-hairline)) ${BASELINE}, #000 ${BASELINE} calc(${BASELINE} + var(--stroke-hairline)), transparent calc(${BASELINE} + var(--stroke-hairline)) 1lh)`;

/**
 * One large statement drawn like lettering on a plan (HORECA numbers):
 * dashed lines across the page at the cap height and baseline of each line,
 * a guide at each side of the text, a dimension line with a FIG. label over
 * it and another measuring its height.
 */
export default function GuidedHeadline({ title, fig }: { /** New lines are kept. */ title: string; fig: string }) {
  return (
    <section
      aria-labelledby="numbers-title"
      className="relative overflow-x-clip py-[calc(var(--spacing-space-5xl)+var(--spacing-space-2xl))] [--guide-color:color-mix(in_srgb,var(--color-ink)_20%,transparent)] lg:py-[calc(2*var(--spacing-space-5xl)+var(--spacing-space-md))]"
    >
      <span aria-hidden data-line-x className="guide-h pointer-events-none absolute inset-x-0 top-0 origin-left [--guide-color:var(--color-line)]" />
      <div className="type-headline relative">
        <span
          aria-hidden
          data-line-x
          className="guide-h pointer-events-none absolute inset-x-[var(--page-guide)] top-0 h-full origin-left"
          style={{ maskImage: LINES_MASK, WebkitMaskImage: LINES_MASK } as CSSProperties}
        />
        <div className="container-page">
          <div className="relative w-fit">
            <h2 id="numbers-title" data-lines className="flow-root">
              <Lines text={title} />
            </h2>
            <div aria-hidden data-dim className="type-fig pointer-events-none absolute inset-0">
              <span data-line-y className="guide-v absolute top-[calc(-1*var(--spacing-space-4xl))] bottom-[calc(-1*var(--spacing-space-xl))] left-0 origin-top" />
              <span data-line-y className="guide-v absolute top-[calc(-1*var(--spacing-space-4xl))] right-0 bottom-[calc(-1*var(--spacing-space-xl))] origin-top" />
              <DimensionLine fig={fig} className="absolute inset-x-0 top-[calc(-1*var(--spacing-space-3xl)-9px)] text-ink" />
            </div>
          </div>
        </div>
        {/* Height of the lettering, first cap line to last baseline */}
        <div
          aria-hidden
          className="pointer-events-none absolute right-[calc(var(--page-guide)+var(--spacing-space-3xl))] hidden w-[var(--stroke-hairline)] text-ink xl:block"
          style={{ top: CAP, bottom: `calc(1lh - ${BASELINE})` }}
        >
          <span data-line-y className="absolute inset-0 origin-top bg-current" />
          <Tick className="top-0 left-1/2" />
          <Tick className="top-full left-1/2" />
        </div>
      </div>
    </section>
  );
}

/** A 45° end tick, centred on its position. */
export function Tick({ className }: { className: string }) {
  return (
    <span
      className={`absolute h-[var(--stroke-hairline)] w-[calc(var(--dimension-tick)*1.4142)] -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-current ${className}`}
    />
  );
}
