import type { CSSProperties } from "react";
import SectionBorder from "@/components/layout/SectionBorder";
import NumberedList from "@/components/elements/NumberedList";
import { Caption } from "@/components/elements/labels";
import Carousel from "@/components/elements/Carousel";
import SketchImage from "@/components/elements/SketchImage";
import type { Img } from "@/sanity/lib/content-types";
import { NO_IMAGE, toImage } from "@/sanity/lib/image";

/* Photos keep close to their own shape: tall to square in the first row,
   square to 4 / 3 below it, so the sizes vary and none ends up too small. */
const FIRST_ROW = { min: 3 / 4, max: 1 };
const OTHER_ROWS = { min: 1, max: 4 / 3 };

/** Width / height of an image's frame. Drawings always keep their own shape. */
function frameRatio(image: Img, row: number, whole: boolean) {
  const own = image.ratio ?? 3 / 4;
  if (whole) return own;
  const { min, max } = row > 0 ? OTHER_ROWS : FIRST_ROW;
  return Math.min(Math.max(own, min), max);
}

/**
 * One stage of a case study ("01 — Concept"), under a full-width dotted line.
 * Left, on three columns: number and name, a short text and, when there are
 * any, the numbered deliverables; it stays on screen while the images pass.
 * Right, on nine: any number of images in two columns, the second starting
 * lower. Images alternate left / right in the order given. On phones and
 * tablets they follow each other, in that same order, in a carousel under the
 * text. Under each: its FIG. number and caption.
 */
export default function ProjectStage({
  id,
  number,
  name,
  text,
  deliverablesLabel,
  deliverables,
  images,
  firstFig,
  drawings = false,
}: {
  id: string;
  number: string;
  name: string;
  text?: string | null;
  deliverablesLabel: string;
  deliverables: string[];
  images: Img[];
  /** FIG. number of the first image; numbering runs on through the page. */
  firstFig: number;
  /** The images are plans: never crop them. */
  drawings?: boolean;
}) {
  const items = images.map((image, i) => ({ image, order: i, ratio: frameRatio(image, Math.floor(i / 2), drawings) }));
  const columns = [items.filter((x) => x.order % 2 === 0), items.filter((x) => x.order % 2 === 1)];
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="relative pt-[calc(var(--section-border-offset)+var(--spacing-space-3xl))] pb-space-4xl lg:pb-space-5xl"
    >
      <SectionBorder />
      <div className="container-page grid-12 gap-y-space-2xl">
        <div className="col-span-12 compact:sm:col-span-8 desktop:col-span-4 desktop:xl:col-span-3">
          <div className="flex flex-col gap-space-lg desktop:sticky desktop:top-[var(--header-h)] desktop:pr-space-md">
            <h2 id={`${id}-title`} data-fade className="type-link-list font-semibold">
              {number} — {name}
            </h2>
            {text && <p data-fade className="type-link-list">{text}</p>}
            {deliverables.length > 0 && (
              <div className="flex flex-col gap-space-sm pt-space-sm">
                <h3 data-fade className="type-link-list">{deliverablesLabel}</h3>
                <NumberedList items={deliverables} rowPadding="py-space-sm" />
              </div>
            )}
          </div>
        </div>

        {items.length > 0 && (
          <div className="col-span-12 min-w-0 desktop:col-span-8 desktop:xl:col-span-9">
            <Carousel label={name} className="desktop:flex desktop:items-start desktop:gap-[var(--grid-gutter)]">
              {columns.map((column, c) => (
                <div key={c} className={`compact:contents desktop:flex desktop:flex-1 desktop:flex-col desktop:gap-space-xl ${c === 1 ? "desktop:pt-space-4xl" : ""}`}>
                  {column.map(({ image, order, ratio }) => (
                    <figure
                      key={order}
                      tabIndex={image.sketch ? 0 : undefined}
                      data-carousel-item
                      className="group flex flex-col gap-[var(--caption-gap)] outline-none compact:order-[var(--order)] compact:carousel-item"
                      style={{ "--order": order } as CSSProperties}
                    >
                      <div data-wipe className="relative w-full overflow-clip bg-surface-alt" style={{ aspectRatio: ratio }}>
                        <SketchImage image={toImage(image) ?? NO_IMAGE} sizes="(min-width: 640px) 44vw, 78vw" />
                      </div>
                      <Caption data-fade number={firstFig + order} text={image.caption} />
                    </figure>
                  ))}
                </div>
              ))}
            </Carousel>
          </div>
        )}
      </div>
    </section>
  );
}
