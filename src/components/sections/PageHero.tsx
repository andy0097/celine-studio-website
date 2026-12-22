import type { ReactNode } from "react";
import ActionLink from "@/components/elements/ActionLink";
import type { SectionButton } from "@/sanity/lib/content-types";

/**
 * Opens an inner page: the title on the left, a short text and the
 * button to its right (under it on small laptops, where both would not fit). `long` is for titles that are whole sentences: they
 * drop to the smaller heading size. `children` (On-site: a photo) sit under
 * the short text.
 */
export default function PageHero({
  title,
  text,
  button,
  long = false,
  className = "pb-space-xl",
  children,
}: {
  title?: string | null;
  text?: string | null;
  button?: SectionButton | null;
  long?: boolean;
  /** Space under the hero. */
  className?: string;
  children?: ReactNode;
}) {
  const hasButton = !!button?.label;
  return (
    <section
      className={`container-page flex flex-col justify-between gap-x-space-2xl gap-y-space-xl pt-[calc(var(--header-h)+var(--spacing-space-4xl)+var(--spacing-space-xl))] ${children ? "lg:flex-row lg:items-start" : "xl:flex-row xl:items-end"} ${className}`}
    >
      <h1 data-page-intro data-intro-lines className={`min-w-0 ${children ? "lg:flex-1" : "xl:flex-1"} ${long ? "type-heading max-w-[820px]" : "type-display"}`}>
        {title}
      </h1>
      {(text || hasButton || children) && (
        <div className={`flex shrink-0 flex-col gap-space-3xl ${children ? "lg:w-[calc((100%-11*var(--grid-gutter))/3+3*var(--grid-gutter))]" : "xl:mr-space-2xl xl:w-[18rem]"}`}>
          {(text || hasButton) && (
            <div data-page-intro data-intro-item className="flex max-w-[25rem] flex-col items-start gap-space-xl pb-space-xs">
              {text && <p className="type-link-list">{text}</p>}
              <ActionLink button={button} />
            </div>
          )}
          {children}
        </div>
      )}
    </section>
  );
}
