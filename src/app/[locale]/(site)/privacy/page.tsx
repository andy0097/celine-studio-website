import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import JsonLd from "@/components/elements/JsonLd";
import LegalText from "@/components/sections/LegalText";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { schemaMarkup } from "@/sanity/lib/schemaMarkup";
import { PRIVACY_QUERY } from "@/sanity/lib/queries";
import type { PrivacyContent } from "@/sanity/lib/content-types";
import { getSettings, pageSeo } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/privacy", PRIVACY_QUERY);

/** Paper "Privacy Policy — A Index". No closing CTA in the design. */
export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const mode = await getFetchMode();
  const [page, settings] = await Promise.all([getContent<PrivacyContent>(PRIVACY_QUERY, locale, mode), getSettings(locale, mode)]);
  const text = page?.text;
  return (
    <PageShell>
      <JsonLd data={schemaMarkup({ href: "/privacy", locale, title: text?.headline, seo: page?.seo ?? null, settings })} />
      <LegalText title={text?.headline ?? ""} updated={text?.updated} chapters={text?.chapters ?? []} note={text?.note} />
    </PageShell>
  );
}
