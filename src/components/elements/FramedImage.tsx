import type { ReactNode } from "react";
import { CropMarks } from "./drawing";

/**
 * An image framed with crop marks and a dimension line above it. The box's
 * shape comes from `aspect`; the image is `children`. It draws itself in with
 * drawInCard (motion/overHeadline) or, on inner pages, inside [data-frame].
 */
export default function FramedImage({
  aspect,
  className = "",
  children,
  ...marks
}: {
  /** Tailwind aspect class, e.g. "aspect-[440/550]". */
  aspect: string;
  /** Classes for the box that clips the image. */
  className?: string;
  children: ReactNode;
} & Parameters<typeof CropMarks>[0]) {
  return (
    <div className={`relative ${aspect}`}>
      <div data-frame-image className={`absolute inset-0 overflow-clip ${className}`}>
        {children}
      </div>
      <CropMarks {...marks} />
    </div>
  );
}
