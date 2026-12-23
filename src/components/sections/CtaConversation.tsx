import SectionBorder from "@/components/layout/SectionBorder";
import ActionLink from "@/components/elements/ActionLink";
import Lines from "@/components/elements/Lines";
import type { SectionButton } from "@/sanity/lib/content-types";

/**
 * Closing CTA of almost every page: the invitation inside a dashed
 * rectangle, itself framed by the page guides and section lines. Below lg the
 * rectangle spans the page margins and grows with its text; from lg it keeps
 * the design's proportions (800 × 380 in a 1440 × 760 frame). On scroll it
 * grows towards you (PageMotion, [data-cta]).
 */
export default function CtaConversation({
  title,
  text,
  button,
}: {
  /** New lines are kept. */
  title: string;
  text?: string | null;
  button: SectionButton | null;
}) {
  return (
    <section
      data-cta
      aria-labelledby="cta-title"
      className="relative flex min-h-[600px] items-center justify-center overflow-clip py-space-5xl lg:h-[760px] lg:py-0"
    >
      <SectionBorder edge />

      <div className="relative flex min-h-[300px] w-[calc(100%-2*var(--page-margin))] flex-col items-center justify-center gap-[28px] px-space-md py-space-2xl text-center lg:h-1/2 lg:w-5/9">
        <svg data-cta-room aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <rect
            width="100%"
            height="100%"
            fill="none"
            stroke="var(--color-line)"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
            style={{ strokeWidth: "var(--stroke-hairline)" }}
          />
        </svg>
        <h2 id="cta-title" data-lines className="type-heading relative">
          <Lines text={title} />
        </h2>
        {text && (
          <p data-fade className="type-link-list relative max-w-[420px] text-pretty">
            {text}
          </p>
        )}
        <div data-cta-button className="relative max-w-full">
          <ActionLink button={button} fallback="primary" className="max-w-full" />
        </div>
      </div>
    </section>
  );
}
