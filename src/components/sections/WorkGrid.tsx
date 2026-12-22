import SketchImage from "@/components/elements/SketchImage";
import { Caption } from "@/components/elements/labels";
import type { Img } from "@/sanity/lib/content-types";
import { NO_IMAGE, toImage } from "@/sanity/lib/image";

/* Work grid: each column starts a little lower than the last one. */
const COLUMN_OFFSET = ["", "sm:pt-[80px]", "sm:pt-space-lg"];

/** Splits the images, in order, into three columns. */
function columns<T>(items: T[]): T[][] {
  const size = Math.ceil(items.length / 3);
  return size ? [0, 1, 2].map((c) => items.slice(c * size, (c + 1) * size)) : [];
}

/**
 * The studio's work in three staggered columns, photos only: each has its
 * FIG. caption and wipes into its sketch on hover. The title is for screen
 * readers.
 */
export default function WorkGrid({
  title,
  images,
  firstFig = 1,
}: {
  title: string;
  images: { _key: string; tall: boolean | null; image: Img | null }[];
  /** FIG. number of the first photo. */
  firstFig?: number;
}) {
  const workColumns = columns(
    images.map((w, i) => ({ key: w._key, tall: !!w.tall, image: toImage(w.image) ?? NO_IMAGE, fig: firstFig + i, caption: w.image?.caption })),
  );
  return (
    <section aria-labelledby="work-title" className="container-page">
      <h2 id="work-title" className="sr-only">{title}</h2>
      <div className="grid grid-cols-1 items-start gap-space-lg sm:grid-cols-3">
        {workColumns.map((column, c) => (
          <div key={c} className={`flex flex-col gap-space-lg ${COLUMN_OFFSET[c]}`}>
            {column.map((item) => (
              <figure key={item.key} tabIndex={item.image.sketch ? 0 : undefined} className="group outline-none">
                <div data-wipe className={`relative overflow-clip bg-surface-alt ${item.tall ? "aspect-[381/480]" : "aspect-[381/300]"}`}>
                  <SketchImage image={item.image} sizes="(min-width: 640px) 33vw, 100vw" />
                </div>
                {/* Cream backing so it reads cleanly over the statement */}
                <Caption number={item.fig} text={item.caption} className="bg-surface pt-[var(--caption-gap)]" />
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
