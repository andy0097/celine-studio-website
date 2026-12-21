"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { caseLink } from "@/i18n/links";
import { Tag } from "@/components/ui/labels";
import { TextLink } from "@/components/ui/links";
import type { CaseStudyCard, Img } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";

export type ShowcaseProject = {
  key: string;
  /** The full-height photo; its caption is shown under it. */
  image: Img | null;
  project: Pick<CaseStudyCard, "title" | "slug" | "hasPage" | "summary" | "location" | "year"> & { kind: string | null };
};

/** Width of the number column plus its gap, so everything lines up under the title. */
const INDENT = "pl-[calc(20px+var(--spacing-space-lg))]";

/**
 * Projects beside one photo as tall as the screen (HORECA): the photo runs
 * from the left edge of the page, the projects are rows on its right. One
 * row is open at a time (the first to begin with) and shows the kind of
 * venue, a short description, place and case-study link; the others are
 * dimmed to their title and tag. Hovering, focusing or tapping a row opens
 * it and wipes its photo in over the previous one. Below the lg breakpoint
 * every project is simply shown open, under its own photo.
 */
export default function ProjectShowcase({ title, projects }: { /** Section name for screen readers. */ title: string; projects: ShowcaseProject[] }) {
  const t = useTranslations("Common");
  // `previous` stays under the new photo while that one wipes in
  const [{ active, previous }, setState] = useState({ active: 0, previous: 0 });
  const open = (i: number) => setState((s) => (s.active === i ? s : { active: i, previous: s.active }));
  const caption = projects[active]?.image?.caption;

  if (!projects.length) return null;
  return (
    <section
      id="projects"
      aria-label={title}
      className="relative py-space-5xl lg:grid lg:grid-cols-2 lg:pt-[calc(2*var(--spacing-space-4xl)+var(--spacing-space-md))] lg:pb-[calc(2*var(--spacing-space-5xl)+var(--spacing-space-md))] xl:grid-cols-[817fr_623fr]"
    >
      {/* The open project's photo, as tall as the screen */}
      <div data-tone="dark-start" className="hidden lg:block">
        <div data-wipe className="relative h-svh min-h-[760px] overflow-clip bg-surface-alt">
          {projects.map(({ key, image }, i) => (
            <div
              key={key}
              aria-hidden={i !== active}
              className={`absolute inset-0 ${
                i === active
                  ? "z-20 [clip-path:inset(0)] transition-[clip-path] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
                  : i === previous
                    ? "z-10 [clip-path:inset(0)]"
                    : "[clip-path:inset(100%_0_0_0)]"
              }`}
            >
              {image?.src && (
                <Image
                  src={image.src}
                  alt={image.alt ?? ""}
                  fill
                  sizes="(min-width: 1280px) 57vw, 50vw"
                  className="object-cover"
                  style={{ objectPosition: objectPosition(image) }}
                />
              )}
            </div>
          ))}
        </div>
        <p className="type-fig mt-[var(--caption-gap)] min-h-[18px] pl-[var(--page-margin)] text-ink-muted">
          {caption && `FIG. 01 — ${caption}`}
        </p>
      </div>

      {/* The rows: the open one takes the height the others leave */}
      <ol className="relative flex flex-col gap-space-4xl lg:h-svh lg:min-h-[760px] lg:gap-0">
        {projects.map(({ key, image, project: p }, i) => {
          const isOpen = i === active;
          const href = caseLink(p);
          const meta = [p.location, p.year].filter(Boolean).join(" — ");
          return (
            <li
              key={key}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") open(i);
              }}
              onClick={() => open(i)}
              onFocus={() => open(i)}
              className={`relative flex flex-col px-[var(--page-margin)] lg:shrink-0 lg:overflow-clip lg:pl-space-lg lg:transition-[flex-grow] lg:duration-700 lg:ease-[cubic-bezier(0.65,0,0.35,1)] lg:motion-reduce:transition-none ${
                isOpen ? "lg:grow" : "lg:grow-0"
              }`}
            >
              <span aria-hidden className="guide-h pointer-events-none absolute inset-x-0 top-0 hidden lg:block" />

              {/* Phones and tablets: each project under its own photo */}
              {image?.src && (
                <div data-wipe className="relative -mx-[var(--page-margin)] mb-space-xl aspect-[4/5] overflow-clip bg-surface-alt sm:mx-0 lg:hidden">
                  <Image src={image.src} alt={image.alt ?? ""} fill sizes="100vw" className="object-cover" style={{ objectPosition: objectPosition(image) }} />
                </div>
              )}

              <div className="flex flex-wrap items-end justify-between gap-x-space-md gap-y-space-xs lg:py-[calc(var(--spacing-space-lg)+var(--spacing-space-md))]">
                <div className={`flex items-start gap-space-lg transition-opacity duration-500 motion-reduce:transition-none ${isOpen ? "" : "lg:opacity-[0.28]"}`}>
                  <span className="type-label w-[20px] shrink-0 pt-space-xs">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="type-heading-sm">
                    {href ? (
                      <Link href={href}>{p.title}</Link>
                    ) : (
                      <button type="button" className="cursor-default text-left">
                        {p.title}
                      </button>
                    )}
                  </h2>
                </div>
                {/* The closed row's tag; the open row has its own under the title */}
                {p.kind && !isOpen && (
                  <span className="ml-auto hidden pb-space-xs opacity-50 lg:block">
                    <Tag>{p.kind}</Tag>
                  </span>
                )}
              </div>

              <div
                className={`flex flex-col gap-space-xl pt-space-lg transition-[opacity,visibility] duration-500 motion-reduce:transition-none lg:h-0 lg:grow lg:overflow-clip lg:pt-0 ${INDENT} ${
                  isOpen ? "lg:delay-200" : "lg:invisible lg:opacity-0"
                }`}
              >
                <div className="flex grow flex-col items-start gap-space-lg">
                  {p.kind && <Tag>{p.kind}</Tag>}
                  {p.summary && <p className="type-link-list max-w-[400px] text-ink-muted">{p.summary}</p>}
                </div>
                <div className="flex flex-col items-start gap-[14px] lg:pb-space-2xl">
                  {meta && <p className="type-label text-ink-muted">{meta}</p>}
                  {href ? <TextLink href={href}>{t("viewCaseStudy")}</TextLink> : <span className="type-link text-ink-subtle">{t("caseStudySoon")}</span>}
                </div>
              </div>
            </li>
          );
        })}
        <span aria-hidden className="guide-h pointer-events-none absolute inset-x-0 bottom-0 hidden lg:block" />
      </ol>
    </section>
  );
}
