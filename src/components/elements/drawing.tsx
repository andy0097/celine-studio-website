import type { CSSProperties, ReactNode } from "react";
import { Fig } from "./labels";

/**
 * Dimension line: solid 1px ink, with a 45° tick at each end and an
 * optional FIG. label in a gap at its centre. Animated by PageMotion
 * ([data-dim-line] draws left to right, ticks and label follow).
 */
export function DimensionLine({ fig, className = "" }: { fig?: ReactNode; className?: string }) {
  const line = <span data-dim-line className="h-[var(--stroke-hairline)] flex-1 origin-left bg-current" />;
  return (
    <div className={`flex h-[18px] items-center ${className}`}>
      {line}
      {fig && (
        <>
          <span data-fig className="shrink-0 px-space-xs whitespace-pre">
            <Fig>{fig}</Fig>
          </span>
          {line}
        </>
      )}
      <span data-tick className="absolute top-1/2 left-0 h-[var(--stroke-hairline)] w-[calc(var(--dimension-tick)*1.4142)] -translate-x-1/2 -rotate-45 bg-current" />
      <span data-tick className="absolute top-1/2 left-full h-[var(--stroke-hairline)] w-[calc(var(--dimension-tick)*1.4142)] -translate-x-1/2 -rotate-45 bg-current" />
    </div>
  );
}

/**
 * Hover state of every button: a dotted frame 4px outside it, whose four
 * lines run 16px past the corners and cross, like construction lines on a
 * plan. They draw on from the top left. Put inside the button, which needs
 * `group/button relative`. The overshoot is a multiple of dash + gap, so the
 * lines cross on a dash. Also shown on keyboard focus. `className` replaces
 * the distance and line colour (TextLink).
 */
export function ButtonLines({ className = "-inset-space-2xs [--guide-color:var(--color-ink-subtle)]" }: { className?: string }) {
  const line =
    "absolute transition-transform duration-500 ease-[cubic-bezier(0.455,0.03,0.515,0.955)] motion-reduce:transition-none group-disabled/button:hidden";
  const h = `${line} guide-h inset-x-[calc(-1*var(--spacing-space-md))] origin-left scale-x-0 group-hover/button:scale-x-100 group-focus-visible/button:scale-x-100`;
  const v = `${line} guide-v inset-y-[calc(-1*var(--spacing-space-md))] origin-top scale-y-0 group-hover/button:scale-y-100 group-focus-visible/button:scale-y-100`;
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
    >
      <span className={`${h} top-0`} />
      <span className={`${h} bottom-0`} />
      <span className={`${v} left-0`} />
      <span className={`${v} right-0`} />
    </span>
  );
}

/**
 * Crop marks around an image, as on Home: verticals from 56px above to 12px
 * below, horizontals running --ov-l / --ov-r past each side (default: the
 * inner overshoot). Put inside the image's `relative` box.
 */
export function CropMarks({
  ovL = "var(--frame-overshoot-inner)",
  ovR = "var(--frame-overshoot-inner)",
  dimension,
}: {
  ovL?: string;
  ovR?: string;
  /** Adds a dimension line 28px above, with this FIG. label. */
  dimension?: ReactNode | true;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10"
      style={{ "--ov-l": ovL, "--ov-r": ovR } as CSSProperties}
    >
      <span data-frame-line="v" className="guide-v absolute top-[calc(-1*var(--frame-overshoot-top))] bottom-[calc(-1*var(--frame-overshoot-bottom))] left-0 origin-top" />
      <span data-frame-line="v" className="guide-v absolute top-[calc(-1*var(--frame-overshoot-top))] bottom-[calc(-1*var(--frame-overshoot-bottom))] right-0 origin-top" />
      <span data-frame-line="h" className="guide-h absolute top-0 right-[calc(-1*var(--ov-r))] left-[calc(-1*var(--ov-l))] origin-left" />
      <span data-frame-line="h" className="guide-h absolute bottom-0 right-[calc(-1*var(--ov-r))] left-[calc(-1*var(--ov-l))] origin-left" />
      {dimension && (
        <DimensionLine
          fig={dimension === true ? undefined : dimension}
          className="absolute inset-x-0 top-[calc(-1*var(--dimension-line-offset)-9px)] text-ink"
        />
      )}
    </div>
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
