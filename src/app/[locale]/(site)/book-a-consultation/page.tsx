import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import Section from "@/components/layout/Section";
import JsonLd from "@/components/elements/JsonLd";
import ConsultationForm from "@/components/elements/ConsultationForm";
import BookingSplit from "@/components/sections/BookingSplit";
import QuoteCentred from "@/components/sections/QuoteCentred";
import QuotePhoto from "@/components/sections/QuotePhoto";
import FaqSplit from "@/components/sections/FaqSplit";
import { quoteProps } from "@/components/sections/quote";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { BOOK_QUERY } from "@/sanity/lib/queries";
import type { BookContent } from "@/sanity/lib/content-types";
import { toImage } from "@/sanity/lib/image";
import { getSettings, pageSeo, shown } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/book-a-consultation", BOOK_QUERY);

/** Paper "Book a Consultation — B Split". No closing CTA: this page is the CTA. */
export default async function BookPage({ params }: PageProps<"/[locale]/book-a-consultation">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings, common] = await Promise.all([
    getContent<BookContent>(BOOK_QUERY, locale, mode),
    getSettings(locale, mode),
    getTranslations("Common"),
  ]);
  const hero = page?.hero;
  const contact = settings?.contact;
  // One testimonial, beside its client's photo as on HORECA: the first linked one that has a photo
  const linkedQuotes = shown(page?.testimonials);
  const quote = linkedQuotes.find((q) => toImage(q.image)) ?? linkedQuotes[0];
  const quoteImage = toImage(quote?.image) ?? toImage(page?.testimonials?.image);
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
          label={common("bookConsultation")}
        >
          {/* Cafés, Calendly links and hours come with the opening section */}
          <ConsultationForm email={contact?.email ?? ""} options={hero} />
        </BookingSplit>
      </Section>

      {/* 02 Testimonial, beside the client's photo when there is one */}
      {quote && (
        <Section data={page?.testimonials}>
          {quoteImage ? <QuotePhoto {...quoteProps(quote)} image={quoteImage} side={page?.testimonials?.imageSide ?? undefined} fig="FIG. 02" /> : <QuoteCentred {...quoteProps(quote)} />}
        </Section>
      )}

      {/* 03 FAQ */}
      <Section data={page?.faq}>
        <FaqSplit title={page?.faq?.headline ?? ""} text={page?.faq?.subheadline} button={page?.faq?.button} items={questions} />
      </Section>
    </PageShell>
  );
}
