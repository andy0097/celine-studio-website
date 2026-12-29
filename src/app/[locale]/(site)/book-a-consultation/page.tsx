import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import BookingSplit from "@/components/sections/BookingSplit";
import TestimonialSlider from "@/components/sections/TestimonialSlider";
import FaqSplit from "@/components/sections/FaqSplit";
import { quoteProps } from "@/components/sections/quote";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { BOOK_QUERY } from "@/sanity/lib/queries";
import type { BookContent } from "@/sanity/lib/content-types";
import { getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/book-a-consultation", BOOK_QUERY);

/** Paper "Book a Consultation — B Split". No closing CTA: this page is the CTA. */
export default async function BookPage({ params }: PageProps<"/[locale]/book-a-consultation">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings] = await Promise.all([
    getContent<BookContent>(BOOK_QUERY, locale, mode),
    getSettings(locale, mode),
  ]);
  const hero = page?.hero;
  const contact = settings?.contact;
  const quotes = shown(page?.testimonials).map(quoteProps);
  const questions = page?.faq?.visible === false ? [] : shown(page?.faq);
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/book-a-consultation", locale, title: hero?.headline, seo: page?.seo ?? null, settings, questions })} />

      {/* 01 Split: photo + form */}
      <Section data={hero}>
        <BookingSplit
          title={hero?.headline}
          text={hero?.subheadline}
          image={hero?.image}
          side={hero?.imageSide ?? undefined}
          phone={contact?.phone}
          email={contact?.email}
          options={hero}
        />
      </Section>

      {/* 02 Testimonials, stone unless another background is chosen */}
      {quotes.length > 0 && (
        <Section data={page?.testimonials}>
          <TestimonialSlider quotes={quotes} plain={!!page?.testimonials?.background} />
        </Section>
      )}

      {/* 03 FAQ */}
      <Section data={page?.faq}>
        <FaqSplit title={page?.faq?.headline ?? ""} text={page?.faq?.subheadline} button={page?.faq?.button} items={questions} />
      </Section>
    </PageShell>
  );
}
