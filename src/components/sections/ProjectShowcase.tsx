"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { caseLink } from "@/i18n/links";
import { Caption, Tag } from "@/components/elements/labels";
import SketchImage from "@/components/elements/SketchImage";
import { TextLink } from "@/components/elements/links";
import type { CaseStudyCard, Img } from "@/sanity/lib/content-types";
import { toImage } from "@/sanity/lib/image";

export type ShowcaseProject = {
  key: string;
  /** The full-height photo; its caption is shown under it. */
  image: Img | null;
  project: Pick<CaseStudyCard, "title" | "slug" | "hasPage" | "summary" | "location" | "year"> & { kind: string | null };
};

/** Width of the number column plus its gap, so everything lines up under the title. */
const INDENT = "pl-[calc(20px+var(--spacing-space-lg))]";

/* The section runs to the left screen edge; its text keeps to the content width. */
const INSET = "max(var(--page-margin), calc((100vw - var(--content-max)) / 2))";

/**
 * Projects beside one photo as tall as the screen (HORECA): the photo runs
 * from the left edge of the page and stays there while the projects, rows
 * on its right with their names at the size of the home page's rows, scroll
 * past. One row is open at a time (the first to begin with) and shows the
 * kind of venue, a short description, place and case-study link; the others
 * are dimmed to their title. Hovering, focusing or tapping a row opens
 * it and wipes its photo in over the previous one. Below the lg breakpoint
 * every project is simply shown open, under its own photo.
 */
export default function ProjectShowcase({
  title,
  projects,
  fig,
}: {
  /** Section name for screen readers. */
  title: string;
  projects: ShowcaseProject[];
  /** FIG. number of the photo. */
  fig: number;
}) {
  const t = useTranslations("Common");
  // `previous` stays under the new photo while that one wipes in
  const [{ active, previous }, setState] = useState({ active: 0, previous: 0 });
  const open = (i: number) => setState((s) => (s.active === i ? s : { active: i, previous: s.active }));

  // The wipe of SketchImage, played from the start each time a project opens.
  // (A CSS transition would skip it for the project that was open just before.)
  const photos = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (active === previous || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wipe = photos.current?.children[active]?.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], {
      duration: 700,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    });
    return () => wipe?.cancel();
  }, [active, previous]);

  if (!projects.length) return null;
  return (
    <section id="projects" aria-label={title} className="relative py-space-5xl lg:grid lg:grid-cols-2" style={{ "--inset": INSET } as CSSProperties}>
      {/* The open project's photo, on screen for as long as the rows are */}
      <div data-tone="dark-start" className="hidden lg:block">
        <figure className="sticky top-0 flex h-svh min-h-[600px] flex-col gap-[var(--caption-gap)] pb-space-md">
          <div ref={photos} data-wipe className="relative grow overflow-clip bg-surface-alt">
            {projects.map(({ key, image }, i) => {
              const photo = toImage(image);
              return (
                <div
                  key={key}
                  aria-hidden={i !== active}
                  className={`group absolute inset-0 ${
                    i === active
                      ? "z-20 [clip-path:inset(0)]"
                      : i === previous
                        ? "z-10 [clip-path:inset(0)]"
                        : "[clip-path:inset(100%_0_0_0)]"
                  }`}
                >
                  {/* Loaded up front (tiny on phones, where it is hidden), so the first wipe already has its photo */}
                  {photo && <SketchImage priority image={photo} sizes="(min-width: 1024px) 50vw, 1px" />}
                </div>
              );
            })}
          </div>
          <Caption number={fig} text={projects[active]?.image?.caption} className="pl-[var(--inset)]" />
        </figure>
      </div>

      <ol className="relative flex flex-col gap-space-4xl lg:gap-0">
        {projects.map(({ key, image, project: p }, i) => {
          const isOpen = i === active;
          const href = caseLink(p);
          const meta = [p.location, p.year].filter(Boolean).join(" — ");
          const photo = toImage(image);
          return (
            <li
              key={key}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") open(i);
              }}
              onClick={() => open(i)}
              onFocus={() => open(i)}
              className="relative flex flex-col px-[var(--page-margin)] lg:pr-[var(--inset)] lg:pl-space-lg"
            >
              <span aria-hidden className="guide-h pointer-events-none absolute inset-x-0 top-0 hidden lg:right-[calc(var(--inset)-var(--guide-to-content))] lg:block" />

              {/* Phones and tablets: each project under its own photo */}
              {photo && (
                <div data-wipe className="group relative -mx-[var(--page-margin)] mb-space-xl aspect-[4/5] overflow-clip bg-surface-alt sm:mx-0 lg:hidden">
                  <SketchImage image={photo} sizes="100vw" />
                </div>
              )}

              <div
                className={`flex items-start gap-space-lg transition-opacity duration-500 motion-reduce:transition-none lg:py-[calc(var(--spacing-space-lg)+var(--spacing-space-md))] ${isOpen ? "" : "lg:opacity-[0.28]"}`}
              >
                <span className="type-label w-[20px] shrink-0 pt-space-sm">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="type-display min-w-0">
                  {href ? (
                    <Link href={href}>{p.title}</Link>
                  ) : (
                    <button type="button" className="cursor-default text-left">
                      {p.title}
                    </button>
                  )}
                </h2>
              </div>

              {/* The same height for every project, so switching rows never moves the page below */}
              <div
                className={`grid transition-[grid-template-rows,opacity,visibility] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none ${INDENT} ${
                  isOpen ? "lg:grid-rows-[1fr]" : "lg:invisible lg:grid-rows-[0fr] lg:opacity-0"
                }`}
              >
                <div className="min-h-0 overflow-clip">
                  <div className="flex flex-col justify-between gap-space-xl pt-space-lg lg:min-h-[260px] lg:pt-0 lg:pb-space-2xl">
                    <div className="flex flex-col items-start gap-space-lg">
                      {p.kind && <Tag>{p.kind}</Tag>}
                      {p.summary && <p className="type-link-list max-w-[400px] text-ink-muted">{p.summary}</p>}
                    </div>
                    <div className="flex flex-col items-start gap-[14px]">
                      {meta && <p className="type-label text-ink-muted">{meta}</p>}
                      {href ? <TextLink href={href}>{t("viewCaseStudy")}</TextLink> : <span className="type-link text-ink-subtle">{t("caseStudySoon")}</span>}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
        <span aria-hidden className="guide-h pointer-events-none absolute inset-x-0 bottom-0 hidden lg:right-[calc(var(--inset)-var(--guide-to-content))] lg:block" />
      </ol>
    </section>
  );
}
