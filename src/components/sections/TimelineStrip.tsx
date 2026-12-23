import ActionLink from "@/components/elements/ActionLink";
import SectionBorder from "@/components/layout/SectionBorder";
import Lines from "@/components/elements/Lines";
import { Tick } from "@/components/elements/drawing";
import type { SectionButton } from "@/sanity/lib/content-types";

/**
 * From concept to opening: a large headline over one dimension line, with a
 * tick for every step and the steps under it. Below xl the line stands on
 * the left and the steps are stacked beside it.
 */
export default function TimelineStrip({
  title,
  text,
  button,
  steps,
}: {
  /** New lines are kept. */
  title: string;
  text?: string | null;
  button?: SectionButton | null;
  steps: { title: string; text: string | null }[];
}) {
  return (
    <section
      aria-labelledby="timeline-title"
      className="relative py-space-5xl lg:py-space-6xl"
    >
      <SectionBorder edge />
      <div className="container-page flex flex-col gap-space-2xl xl:gap-space-lg">
        <h2 id="timeline-title" data-lines className="type-heading">
          <Lines text={title} />
        </h2>
        {text && <p data-fade className="type-link-list max-w-[420px]">{text}</p>}
        <div className="relative xl:pt-[calc(var(--spacing-space-lg)+var(--spacing-space-md))]">
          <span aria-hidden data-line-y className="pointer-events-none absolute inset-y-0 left-0 w-[var(--stroke-hairline)] origin-top bg-ink xl:hidden" />
          <span aria-hidden data-line-x className="pointer-events-none absolute inset-x-0 top-0 hidden h-[var(--stroke-hairline)] origin-left bg-ink xl:block" />
          <Tick className="top-full left-0 xl:top-0 xl:left-full" />
          <ol data-stagger className="flex flex-col gap-space-2xl pb-space-lg xl:grid xl:auto-cols-fr xl:grid-flow-col xl:gap-space-lg xl:pb-0">
            {steps.map((s, i) => (
              <li key={s.title} className="relative flex flex-col gap-space-md pl-space-xl xl:gap-[calc(var(--spacing-space-lg)+var(--spacing-space-md))] xl:pl-0">
                <span aria-hidden>
                  <Tick className="top-0 left-0 xl:top-[calc(-1*var(--spacing-space-lg)-var(--spacing-space-md))]" />
                </span>
                <span className="type-label text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex flex-col gap-space-md">
                  <h3 className="type-lead">{s.title}</h3>
                  {s.text && <p className="type-link-list max-w-[320px] text-ink-muted xl:max-w-[205px]">{s.text}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <ActionLink data-fade button={button} className="mt-space-xl" />
      </div>
    </section>
  );
}
