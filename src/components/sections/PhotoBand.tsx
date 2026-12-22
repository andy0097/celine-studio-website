import Photo from "@/components/elements/Photo";
import type { ReactNode } from "react";
import { Caption } from "@/components/elements/labels";
import type { Img } from "@/sanity/lib/content-types";

/**
 * The large photo under a page's title (Residential, HORECA, Studio). It
 * starts at the content width and grows to the full screen width on scroll.
 * Laid out full width; it grows upwards, into the space above, so nothing
 * below moves. The menu turns light over it, unless the photo is bright. The caption shows when the
 * photo has one.
 */
export default function PhotoBand({
  image,
  ratio = "aspect-[1440/523] min-h-[320px]",
  aside,
  dark = true,
}: {
  image: Img | null | undefined;
  /** Classes that set the photo's proportions. */
  ratio?: string;
  /** Small text at the end of the caption line ("Since 2015"). */
  aside?: ReactNode;
  /** The photo is dark enough for the light menu; false keeps the menu black over a bright one. */
  dark?: boolean;
}) {
  return (
    <section aria-label={image?.alt ?? undefined}>
      <figure className="flex flex-col gap-[var(--caption-gap)]">
        <div data-tone={dark ? "dark" : undefined}>
          <div data-grow className="origin-bottom">
            <div data-page-intro data-intro-media className={`relative w-full overflow-clip ${ratio}`}>
              <div data-parallax className="absolute inset-0">
                <Photo image={image} priority />
              </div>
            </div>
          </div>
        </div>
        {(image?.caption || aside) && (
          <div data-page-intro data-intro-item className="container-page flex flex-wrap justify-between gap-space-md">
            {image?.caption && <Caption number={1} text={image.caption} />}
            {aside && <span className="type-fig text-ink-muted">{aside}</span>}
          </div>
        )}
      </figure>
    </section>
  );
}
