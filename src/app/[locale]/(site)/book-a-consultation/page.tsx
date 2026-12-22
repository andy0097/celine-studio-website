import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import BookingSplit from "@/components/sections/BookingSplit";
import TestimonialSlider from "@/components/sections/TestimonialSlider";
import FaqSplit from "@/components/sections/FaqSplit";
import { quoteProps } from "@/components/sections/quote";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { BOOK_QUERY } from "@/sanity/lib/queries";
import type { BookContent } from "@/sanity/lib/content-types";
import { getSettings, seoMetadata } from "@/sanity/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/book-a-consultation">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<BookContent>(BOOK_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/book-a-consultation", locale, page?.seo ?? null, { title: page?.hero?.title, description: page?.hero?.intro, defaults: settings?.seo });
}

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
  const quotes = (page?.testimonials ?? []).filter(Boolean).map(quoteProps);
  return (
    <PageShell>
      {/* 01 Split: photo + form */}
      <BookingSplit title={hero?.title} text={hero?.intro} image={hero?.image} phone={contact?.phone} email={contact?.email} />

      {/* 02 Testimonials, stone */}
      {quotes.length > 0 && <TestimonialSlider quotes={quotes} />}

      {/* 03 FAQ */}
      <FaqSplit title={page?.faq?.title ?? ""} items={(page?.faq?.items ?? []).filter(Boolean)} />
    </PageShell>
  );
}
