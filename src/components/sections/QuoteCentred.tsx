import { useTranslations } from "next-intl";
import Attribution from "@/components/ui/Attribution";

/** A client quote, centred in a quiet band (Residential, case studies). Text as on Home. */
export default function QuoteCentred({
  quote,
  name,
  initials,
  project,
}: {
  quote: string;
  name: string;
  initials: string;
  project: string;
}) {
  const t = useTranslations("Common");
  return (
    <section aria-label={t("clientTestimonial")} className="relative py-space-5xl lg:py-space-6xl">
      <span aria-hidden data-line-x className="guide-h pointer-events-none absolute inset-x-0 top-0 origin-left" />
      <figure className="container-page flex flex-col items-center gap-space-xl">
        <blockquote
          data-lines
          className="type-body max-w-[602px] text-center"
        >
          “{quote}”
        </blockquote>
        <Attribution data-fade initials={initials} name={name} project={project} />
      </figure>
    </section>
  );
}
