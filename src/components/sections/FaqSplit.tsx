import SectionBorder from "@/components/layout/SectionBorder";
import Faq from "@/components/elements/Faq";
import SectionIntro from "@/components/elements/SectionIntro";
import type { FaqItem, SectionButton } from "@/sanity/lib/content-types";

/** FAQ, the same on every page that has one: title on the left half, accordion on the right. */
export default function FaqSplit({
  title,
  text,
  button,
  items,
  column = false,
}: {
  title: string;
  text?: string | null;
  button?: SectionButton | null;
  items: FaqItem[];
  /** Inside a page column (On-site, beside its form): the title over the accordion. */
  column?: boolean;
}) {
  return (
    <section aria-labelledby="faq-title" className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-4xl))] pb-space-5xl">
      <SectionBorder />
      <div className={column ? "flex flex-col gap-space-2xl" : "container-page grid-12 gap-y-space-2xl"}>
        <div className={column ? undefined : "col-span-12 lg:col-span-6"}>
          <h2 id="faq-title" data-lines className="type-heading">
            {title}
          </h2>
          <SectionIntro text={text} button={button} className="pt-space-xl" />
        </div>
        <Faq items={items} className={column ? "" : "col-span-12 lg:col-span-6"} />
      </div>
    </section>
  );
}
