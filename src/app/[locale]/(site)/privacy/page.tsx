import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import LegalText from "@/components/sections/LegalText";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { PRIVACY_QUERY } from "@/sanity/lib/queries";
import type { PrivacyContent } from "@/sanity/lib/content-types";
import { getSettings, seoMetadata } from "@/sanity/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const [page, settings] = await Promise.all([getContent<PrivacyContent>(PRIVACY_QUERY, locale), getSettings(locale)]);
  return seoMetadata("/privacy", locale, page?.seo ?? null, { title: page?.title, defaults: settings?.seo });
}

/** Paper "Privacy Policy — A Index". No closing CTA in the design. */
export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const page = await getContent<PrivacyContent>(PRIVACY_QUERY, locale, mode);
  return (
    <PageShell>
      <LegalText title={page?.title ?? ""} updated={page?.updated} sections={page?.sections ?? []} note={page?.note} />
    </PageShell>
  );
}
