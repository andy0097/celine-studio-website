import type { ComponentProps } from "react";
import SplitHeading from "@/components/elements/SplitHeading";
import SectionBorder from "@/components/layout/SectionBorder";
import ServicesGrid from "@/components/sections/ServicesGrid";

/** All the studio's services: a title over the numbered grid, with photos in its empty cells (Process). */
export default function ServicesBand({ title, items, photos }: { title: string } & ComponentProps<typeof ServicesGrid>) {
  return (
    <section aria-labelledby="services-title" className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-4xl))] pb-space-5xl">
      <SectionBorder />
      <div className="container-page">
        <SplitHeading id="services-title" title={title} titleWidth="max-w-none" />
        <ServicesGrid items={items} photos={photos} />
      </div>
    </section>
  );
}
