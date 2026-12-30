"use client";

import { useTranslations } from "next-intl";
import PageShell from "@/components/layout/PageShell";
import PageHero from "@/components/sections/PageHero";

/** The 404 page, between the site's header and footer. A client component: it gets no params, and takes its language from the layout. */
export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <PageShell>
      <title>{`${t("title")} — Celine Studio`}</title>
      <PageHero
        title={t("title")}
        text={t("text")}
        button={{ label: t("home"), page: "/", style: "primary" }}
        className="pb-space-5xl"
      />
    </PageShell>
  );
}
