import SectionBorder from "@/components/layout/SectionBorder";
import ServicesGrid from "@/components/sections/ServicesGrid";

/** How an on-site visit works: a title with the visit's key facts (duration, fee) beside it, over the numbered steps. */
export default function VisitSteps({
  title,
  facts,
  steps,
}: {
  title: string;
  facts: { label: string; value?: string | null }[];
  steps: { title: string; text: string | null }[];
}) {
  return (
    <section aria-labelledby="visit-title" className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-4xl))] pb-space-5xl">
      <SectionBorder />
      <div className="container-page flex flex-col gap-[56px]">
        <div className="flex flex-wrap items-end justify-between gap-space-xl">
          <h2 id="visit-title" data-lines className="type-heading">{title}</h2>
          <dl data-stagger className="flex gap-space-2xl pb-space-xs">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-[6px]">
                <dt className="type-label text-ink-muted">{f.label}</dt>
                <dd className="type-link-list">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ServicesGrid items={steps} />
      </div>
    </section>
  );
}
