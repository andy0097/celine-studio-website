import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import JsonLd from "@/components/elements/JsonLd";
import AlternateSlugs from "@/components/layout/AlternateSlugs";
import ProjectHero from "@/components/sections/ProjectHero";
import ProjectStage from "@/components/sections/ProjectStage";
import QuoteCentred from "@/components/sections/QuoteCentred";
import NextProject from "@/components/sections/NextProject";
import CtaConversation from "@/components/sections/CtaConversation";
import { quoteProps } from "@/components/sections/quote";
import { caseStudyHref } from "@/i18n/links";
import { redirect } from "@/i18n/navigation";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { CASE_STUDY_ANY_SLUG_QUERY, CASE_STUDY_QUERY, CASE_STUDY_SLUGS_QUERY } from "@/sanity/lib/queries";
import type { CaseStudyContent } from "@/sanity/lib/content-types";
import { cardHref, ctaProps, getSettings, seoMetadata } from "@/sanity/lib/site";
import { stegaClean } from "next-sanity";

type Params = PageProps<"/[locale]/projects/[slug]">;

/** Every project with a page, by its slug in this language. */
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const slugs = await getContent<{ ro: string; en: string }[]>(CASE_STUDY_SLUGS_QUERY, params.locale as Locale);
  return (slugs ?? []).map((s) => ({ slug: params.locale === "en" ? s.en : s.ro }));
}

async function load(params: Params["params"], mode?: Awaited<ReturnType<typeof getFetchMode>>) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  return { locale, page: await getContent<CaseStudyContent>(CASE_STUDY_QUERY, locale, mode, { slug: decodeURIComponent(slug) }) };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, page } = await load(params);
  if (!page) return {};
  const settings = await getSettings(locale);
  return seoMetadata((l) => caseStudyHref(l === "en" ? page.slugs.en : page.slugs.ro), locale, page.seo, {
    title: page.title,
    description: page.lead ?? page.summary,
    defaults: settings?.seo,
  });
}

/** The four stages of every project, in order; `drawings` are plans, never cropped. */
const STAGES = [
  { key: "concept", drawings: false },
  { key: "planning", drawings: true },
  { key: "renderings", drawings: false },
  { key: "execution", drawings: false },
] as const;

/** "Apartment, Oradea" → "Apartment": the hero already names the city beside the title. */
function heroTitle(title: string, location: string | null) {
  const suffix = `, ${stegaClean(location)}`;
  const clean = stegaClean(title);
  if (!location || !clean.endsWith(suffix)) return title;
  // In the live preview the text ends with an invisible marker, which keeps it clickable
  return clean.slice(0, -suffix.length) + title.slice(clean.length);
}

/**
 * A case study: the photo with the project's name, city and services over
 * it, then its stages (Concept, Planning, Renderings, Execution), each with
 * its own text and images. A stage with nothing in it is left out. A
 * client's quote follows on the projects that have one.
 */
export default async function CaseStudyPage({ params }: Params) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const mode = await getFetchMode();
  const [{ page }, settings, t] = await Promise.all([
    load(params, mode),
    getSettings(locale as Locale, mode),
    getTranslations("CaseStudy"),
  ]);
  if (!page) {
    // The other language's slug (e.g. /en/projects/apartament-oradea after language detection): send to this language's
    const other = await getContent<{ ro: string; en: string } | null>(CASE_STUDY_ANY_SLUG_QUERY, locale as Locale, mode, {
      slug: decodeURIComponent((await params).slug),
    });
    if (other) redirect({ href: caseStudyHref(locale === "en" ? other.en : other.ro), locale: locale as Locale });
    notFound();
  }

  const stages = STAGES.map((stage) => {
    const content = page.stages?.[stage.key];
    return {
      ...stage,
      text: content?.text,
      deliverables: content?.deliverables ?? [],
      images: (content?.images ?? []).filter((img) => !!img.src),
    };
  }).filter((stage) => stage.text || stage.images.length || stage.deliverables.length);

  return (
    <PageShell>
      <AlternateSlugs slugs={page.slugs} />
      <JsonLd
        data={schemaMarkup({
          href: (l) => caseStudyHref(l === "en" ? page.slugs.en : page.slugs.ro),
          locale: locale as Locale,
          title: page.title,
          seo: page.seo,
          settings,
          project: page,
        })}
      />

      {/* 01 Photo with the name, city and services */}
      <ProjectHero title={heroTitle(page.title, page.location)} location={page.location} services={page.services ?? []} image={page.hero} />

      {/* 02 Stages */}
      {stages.map((stage, i) => (
        <ProjectStage
          key={stage.key}
          id={stage.key}
          number={String(i + 1).padStart(2, "0")}
          name={t(`stages.${stage.key}`)}
          text={stage.text}
          deliverablesLabel={t("deliverables")}
          deliverables={stage.deliverables}
          images={stage.images}
          firstFig={1 + stages.slice(0, i).reduce((n, s) => n + s.images.length, 0)}
          drawings={stage.drawings}
        />
      ))}

      {/* 03 Testimonial */}
      {page.testimonial && <QuoteCentred {...quoteProps(page.testimonial)} />}

      {/* 04 Next project */}
      {page.next && <NextProject label={page.next.title} href={cardHref(page.next)} />}

      {/* 05 CTA (as on Residential) */}
      <CtaConversation {...ctaProps(null, settings)} />
    </PageShell>
  );
}
