import Image from "next/image";
import { useTranslations } from "next-intl";
import { CropMarks } from "@/components/ui/drawing";
import type { SketchImageData } from "@/components/ui/SketchImage";

/**
 * A client quote beside a portrait of the client (HORECA): the quote starts
 * near the top of the photo and the name sits at its foot. The photo is
 * framed with crop marks that run across the page and a dimension line.
 */
export default function QuotePhoto({ quote, name, project, image, fig }: { quote: string; name: string; project: string; image: SketchImageData; fig: string }) {
  const t = useTranslations("Common");
  return (
    <section
      aria-label={t("clientTestimonial")}
      className="relative overflow-x-clip py-space-5xl lg:py-[calc(2*var(--spacing-space-5xl)+var(--spacing-space-md))]"
    >
      <span aria-hidden data-line-x className="guide-h pointer-events-none absolute inset-x-0 top-0 origin-left" />
      <figure className="container-page grid-12 gap-y-space-5xl">
        <div className="contents lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:gap-space-3xl lg:py-space-xl">
          <blockquote data-lines className="type-lead order-1 col-span-12 max-w-[540px] leading-[37px] tracking-[-0.02em]">
            “{quote}”
          </blockquote>
          <figcaption data-fade className="order-3 col-span-12 -mt-space-4xl flex flex-col gap-[2px] lg:mt-0">
            <span className="type-link">{name}</span>
            <span className="type-label text-ink-muted">{project}</span>
          </figcaption>
        </div>
        <div
          data-frame
          className="relative order-2 col-span-12 aspect-[3/4] w-full max-w-[600px] justify-self-end [--guide-color:color-mix(in_srgb,var(--color-ink)_20%,transparent)] lg:col-span-6"
        >
          <div data-frame-image className="absolute inset-0 overflow-clip bg-surface-alt">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover"
              style={{ objectPosition: image.position }}
            />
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
