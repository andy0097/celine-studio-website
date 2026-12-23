import { PortableText, type PortableTextComponents } from "next-sanity";
import { useTranslations } from "next-intl";
import Contents from "@/components/elements/Contents";
import type { PrivacyContent } from "@/sanity/lib/content-types";

/** The section body: paragraphs, lists and links in the site's prose style. */
const PROSE: PortableTextComponents = {
  block: { normal: ({ children }) => <p className="type-prose">{children}</p> },
  list: {
    bullet: ({ children }) => <ul className="type-prose list-disc pl-space-lg">{children}</ul>,
    number: ({ children }) => <ol className="type-prose list-decimal pl-space-lg">{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => (
      <a href={value?.href} className="underline underline-offset-4">
        {children}
      </a>
    ),
  },
};

/** "2026-03-01" → "01.03.2026" (placeholder until the date is set in the Studio). */
function formatDate(iso?: string | null) {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "XX.XX.2026";
}

/** A legal page: large title with its date, a sticky table of contents, and the numbered text. */
export default function LegalText({
  title,
  updated,
  chapters,
  note,
}: {
  title: string;
  updated?: string | null;
  chapters: NonNullable<NonNullable<PrivacyContent["text"]>["chapters"]>;
  note?: string | null;
}) {
  const t = useTranslations("Privacy");
  const items = chapters.map((s, i) => ({ ...s, id: s.anchor || `section-${i + 1}` }));
  return (
    <section className="container-page pt-[calc(var(--header-h)+var(--spacing-space-4xl))] pb-space-5xl">
      <div className="flex flex-wrap items-end justify-between gap-x-space-xl gap-y-space-md pb-space-3xl">
        {/* On phones the size follows the width, so "confidențialitate" (6em) fits on its line */}
        <h1 data-page-intro data-intro-lines className="type-display max-sm:text-[length:min(64px,calc((100vw-2*var(--page-margin))/6.1))]">{title}</h1>
        <p data-page-intro data-intro-item className="type-label pb-space-xl text-ink-muted">
          {t("updated", { date: formatDate(updated) })}
        </p>
      </div>

      <div className="grid-12 items-start gap-y-space-2xl">
        <div data-page-intro data-intro-item className="col-span-12 lg:col-span-3">
          <Contents label={t("contents")} items={items.map(({ id, title }) => ({ id, title }))} />
        </div>

        <div className="col-span-12 flex max-w-[576px] flex-col gap-space-3xl lg:col-span-6 lg:col-start-5">
          {items.map((s, i) => (
            <article key={s._key} id={s.id} data-stagger className="flex scroll-mt-[calc(var(--header-h)+var(--spacing-space-4xl))] flex-col gap-space-md">
              <h2 className="type-lead">
                {String(i + 1).padStart(2, "0")} — {s.title}
              </h2>
              {s.body && <PortableText value={s.body} components={PROSE} />}
            </article>
          ))}
          {note && (
            <p data-fade className="type-label border-t border-dashed border-ink/20 pt-space-lg text-ink-muted">{note}</p>
          )}
        </div>
      </div>
    </section>
  );
}
