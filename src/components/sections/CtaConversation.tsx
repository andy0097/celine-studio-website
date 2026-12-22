import { ButtonLink } from "@/components/ui/links";
import Lines from "@/components/ui/Lines";
import { ROUTES } from "@/i18n/links";

/**
 * Closing CTA used on every inner page: the invitation inside a dashed
 * rectangle, itself framed by the page guides and section lines. Below lg the
 * rectangle spans the page margins and grows with its text; from lg it keeps
 * the design's proportions (800 × 380 in a 1440 × 760 frame). On scroll it
 * grows towards you (PageMotion, [data-cta]).
 */
export default function CtaConversation({
  title = "It all starts with a conversation.",
  cta = "Book a free consultation",
}: {
  title?: string;
  cta?: string;
}) {
  return (
    <section
      data-cta
      aria-labelledby="cta-title"
      className="relative flex min-h-[600px] items-center justify-center overflow-clip py-space-5xl lg:h-[760px] lg:py-0"
    >
      <span aria-hidden data-line-x className="guide-h pointer-events-none absolute inset-x-0 top-0 origin-left" />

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
        <h2 id="cta-title" data-lines className="type-heading-sm relative">
          <Lines text={title} />
        </h2>
        <div data-cta-button className="relative max-w-full">
          <ButtonLink href={ROUTES.book} className="max-w-full">
            {cta}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
