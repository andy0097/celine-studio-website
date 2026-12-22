import SectionBorder from "@/components/layout/SectionBorder";
import { useTranslations } from "next-intl";
import Attribution from "@/components/elements/Attribution";
import { CropMarks } from "@/components/elements/drawing";
import SketchImage, { type SketchImageData } from "@/components/elements/SketchImage";

/**
 * A client quote on the left, beside a portrait of the client (HORECA); text
 * as on Home. The quote starts
 * near the top of the photo and the name sits at its foot. The photo is
 * framed with crop marks that run across the page and a dimension line.
 */
export default function QuotePhoto({ quote, name, initials, project, image, fig }: { quote: string; name: string; initials: string; project: string; image: SketchImageData; fig: string }) {
  const t = useTranslations("Common");
  return (
    <section
      aria-label={t("clientTestimonial")}
      className="relative overflow-x-clip py-space-5xl lg:py-space-6xl"
    >
      <SectionBorder edge />
      <figure className="container-page grid-12 gap-y-space-5xl">
        <div className="contents lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:gap-space-3xl lg:py-space-xl">
          <blockquote data-lines className="type-body order-1 col-span-12 max-w-[540px]">
            “{quote}”
          </blockquote>
          <Attribution data-fade initials={initials} name={name} project={project} className="order-3 col-span-12 -mt-space-4xl lg:mt-0" />
        </div>
        <div
          data-frame
          className="group relative order-2 col-span-12 aspect-[3/4] w-full max-w-[600px] justify-self-end [--guide-color:color-mix(in_srgb,var(--color-ink)_20%,transparent)] lg:col-span-6"
        >
          <div data-frame-image className="absolute inset-0 overflow-clip bg-surface-alt">
            <SketchImage image={image} sizes="(min-width: 1024px) 600px, 100vw" />
          </div>
          {/* Top and bottom lines reach the page guides on both sides */}
          <CropMarks
            ovL="calc(min(100vw - 2 * var(--page-margin), var(--content-max)) - 100% + var(--guide-to-content))"
            ovR="var(--guide-to-content)"
            dimension={fig}
          />
        </div>
      </figure>
    </section>
  );
}
