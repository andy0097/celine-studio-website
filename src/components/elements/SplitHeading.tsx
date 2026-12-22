import type { ReactNode } from "react";

/** Section intro: the title on the left, a short paragraph bottom-right. */
export default function SplitHeading({
  id,
  title,
  text,
  titleWidth = "max-w-[820px]",
}: {
  id: string;
  title: ReactNode;
  text?: ReactNode;
  titleWidth?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-space-xl gap-y-space-lg pb-space-3xl">
      <h2 id={id} data-lines className={`type-heading ${titleWidth}`}>
        {title}
      </h2>
      {text && (
        <p data-fade className="type-link-list max-w-[360px] pb-space-xs">
          {text}
        </p>
      )}
    </div>
  );
}
