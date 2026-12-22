import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import PageShell from "@/components/layout/PageShell";
import LegalText from "@/components/sections/LegalText";
import { getContent, getFetchMode } from "@/sanity/lib/fetch";
import { PRIVACY_QUERY } from "@/sanity/lib/queries";
import type { PrivacyContent } from "@/sanity/lib/content-types";
import { pageSeo } from "@/sanity/lib/site";

export const generateMetadata = pageSeo("/privacy", PRIVACY_QUERY);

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
