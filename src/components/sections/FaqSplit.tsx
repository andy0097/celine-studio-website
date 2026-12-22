import SectionBorder from "@/components/layout/SectionBorder";
import Faq, { type FaqItem } from "@/components/elements/Faq";

/** FAQ, the same on every page that has one: title on the left half, accordion on the right. */
export default function FaqSplit({ title, items }: { title: string; items: FaqItem[] }) {
  return (
    <section aria-labelledby="faq-title" className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-4xl))] pb-space-5xl">
      <SectionBorder />
      <div className="container-page grid-12 gap-y-space-2xl">
        <h2 id="faq-title" data-lines className="type-heading col-span-12 lg:col-span-6">
          {title}
        </h2>
        <Faq items={items} className="col-span-12 lg:col-span-6" />
      </div>
    </section>
  );
}
