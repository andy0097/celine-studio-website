import Image from "next/image";
import type { Img } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";

/**
 * A photo from Sanity that fills its `relative` parent, held at its focus
 * point. Renders nothing while there is no photo. For photos that turn into
 * their drawing on hover, use SketchImage.
 */
export default function Photo({
  image,
  sizes = "100vw",
  priority = false,
  position,
}: {
  image: Img | null | undefined;
  sizes?: string;
  /** Load at once: photos at the top of a page. */
  priority?: boolean;
  /** Focus point while the image has none of its own. */
  position?: string;
}) {
  if (!image?.src) return null;
  return (
    <Image
      src={image.src}
      alt={image.alt ?? ""}
      data-sanity={image.edit}
      fill
      priority={priority}
      sizes={sizes}
      className="object-cover"
      style={{ objectPosition: objectPosition(image) ?? position }}
    />
  );
}
