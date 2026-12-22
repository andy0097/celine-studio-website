import type { ComponentProps } from "react";
import ActionLink from "@/components/elements/ActionLink";
import SplitHeading from "@/components/elements/SplitHeading";
import SectionBorder from "@/components/layout/SectionBorder";
import ServicesGrid from "@/components/sections/ServicesGrid";
import type { SectionButton } from "@/sanity/lib/content-types";

/** All the studio's services: a title over the numbered grid, with photos in its empty cells (Process). */
export default function ServicesBand({
  title,
  text,
  button,
  items,
  photos,
}: { title: string; text?: string | null; button?: SectionButton | null } & ComponentProps<typeof ServicesGrid>) {
  return (
    <section aria-labelledby="services-title" className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-4xl))] pb-space-5xl">
      <SectionBorder />
      <div className="container-page">
        <SplitHeading id="services-title" title={title} text={text} titleWidth="max-w-none" />
        <ServicesGrid items={items} photos={photos} />
        <ActionLink data-fade button={button} className="mt-space-2xl" />
      </div>
    </section>
  );
}
