"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { caseLink } from "@/i18n/links";
import { ArrowUpRight } from "@/components/ui/icons";
import type { CaseStudyRow, Img } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Photos per project: one main photo and two smaller ones. */
const STRIP_COUNT = 3;

/**
 * The project's three photos: its cover, then its first gallery images,
 * repeated from the start while a project has fewer.
 */
function stripImages(p: CaseStudyRow): Img[] {
  const all = [p.image, ...(p.gallery ?? [])].filter((img): img is Img => !!img?.src);
  const seen = new Set<string>();
  const unique = all.filter((img) => (seen.has(img.src!) ? false : (seen.add(img.src!), true)));
  if (!unique.length) return [];
  return Array.from({ length: STRIP_COUNT }, (_, k) => unique[k % unique.length]);
}

/**
 * Completed projects as rows, in the structure of the home page's
 * Residential / HORECA rows: number, title, place and year, and the
 * case-study link. Hovering (or focusing, or tapping) a row dims the others
 * and opens the project's three photos under it: the main one at 60% of the
 * width, the other two at 20% each. The photos themselves stay put; hovering
 * one only fades its plan (its sketch) in over it. The open row is as tall as
 * the screen allows while the rows above and below it stay in view. Leaving
 * the section closes it. On touch screens the first project is open from the
 * start.
 */
export default function ProjectAccordion({
  id,
  title,
  projects,
}: {
  id?: string;
  /** Section name for screen readers ("Proiecte finalizate"). */
  title: string;
  projects: CaseStudyRow[];
}) {
  const t = useTranslations("Common");
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const firstRun = useRef(true);

  // Touch screens start on the first project
  useGSAP(
    () => {
      if (window.matchMedia("(hover: none)").matches) setActive(0);
    },
    { scope: root },
  );

  // Open the active row, close the rest
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const instant = firstRun.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      firstRun.current = false;

      // Tall enough to fill the screen while the open row and one row above and below stay visible
      const photoHeight = () => {
        const heads = q("[data-pa-head]") as HTMLElement[];
        const head = Math.max(...heads.map((h) => h.offsetHeight));
        const caption = (q("figcaption")[0] as HTMLElement | undefined)?.offsetHeight ?? 0;
        const spacer = (q("[data-pa-spacer]")[0] as HTMLElement | undefined)?.offsetHeight ?? 0;
        const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--spacing-space-sm")) || 0;
        return Math.max(320, window.innerHeight - 3 * head - caption - gap - spacer);
      };

      const layout = (animate: boolean) => {
        const h = photoHeight();
        q("[data-pa-row]").forEach((row) => {
          const r = row as HTMLElement;
          const in_ = gsap.utils.selector(r);
          const open = active !== null && r.dataset.paRow === String(active);
          gsap.set(in_("[data-pa-media]"), { height: h });
          gsap.to(in_("[data-pa-panel]"), { height: open ? "auto" : 0, duration: animate ? 0.8 : 0, ease: "power3.inOut", overwrite: "auto" });
          gsap.to(in_("[data-pa-head]"), { opacity: active === null || open ? 1 : 0.28, duration: animate ? 0.5 : 0, overwrite: "auto" });
        });
      };
      layout(!instant);

      const onResize = () => layout(false);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    },
    { dependencies: [active], scope: root },
  );

  return (
    <section
      ref={root}
      id={id}
      aria-label={title}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setActive(null);
      }}
      className="relative mt-space-4xl py-space-5xl"
    >
      <ol className="relative">
        {projects.map((p, i) => {
          const href = caseLink(p);
          const number = p.number ?? String(i + 1).padStart(2, "0");
          const meta = [p.location, p.year].filter(Boolean).join(" — ");
          const images = stripImages(p);
          // The place is already in the meta line, so "Casă de familie, Cluj" reads "Casă de familie"
          const name = p.location && p.title.endsWith(`, ${p.location}`) ? p.title.slice(0, -(p.location.length + 2)) : p.title;
          return (
            <li key={p._id} data-pa-row={i} className="relative">
              {/* Row: number, title, place and link */}
              <div
                data-pa-head
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(i);
                }}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="relative"
              >
                <span aria-hidden className="guide-h pointer-events-none absolute inset-x-[var(--content-inset)] top-0" />
                <div className="container-page flex flex-wrap items-end justify-between gap-x-space-lg gap-y-space-md pt-space-xl pb-space-lg">
                  <div className="flex items-start gap-space-lg">
                    <span className="type-label pt-space-sm">{number}</span>
                    <h3 className="type-heading" aria-label={p.title}>
                      {href ? <Link href={href}>{name}</Link> : name}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end gap-space-sm pb-space-xs">
                    {meta && <p className="type-label text-ink-muted">{meta}</p>}
                    {href ? (
                      <Link href={href} className="type-link flex items-center gap-space-sm border-b border-ink pb-space-xs">
                        {t("viewCaseStudy")}
                        <ArrowUpRight />
                      </Link>
                    ) : (
                      <span className="type-link text-ink-subtle">{t("caseStudySoon")}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Photos, 60 / 20 / 20, shown while the row is open; hovering one lays its plan over it */}
              <div data-pa-panel className="h-0 overflow-hidden" aria-hidden={active !== i}>
                <div className="container-page grid grid-cols-[3fr_1fr_1fr] gap-space-xs">
                  {images.map((img, k) => {
                    const sizes = k === 0 ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 20vw, 50vw";
                    return (
                      <figure key={k} className="group flex min-w-0 flex-col gap-space-sm">
                        <div data-pa-media className="relative h-[320px] overflow-clip bg-surface-alt">
                          <Image src={img.src!} alt={img.alt ?? ""} fill sizes={sizes} className="object-cover" style={{ objectPosition: objectPosition(img) }} />
                          {img.sketch && (
                            <Image
                              src={img.sketch}
                              alt=""
                              aria-hidden
                              fill
                              sizes={sizes}
                              className="object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100 motion-reduce:transition-none"
                              style={{ objectPosition: objectPosition(img) }}
                            />
                          )}
                        </div>
                        <figcaption className="type-fig min-h-[18px] truncate text-ink-muted">
                          {`FIG. ${String(k + 1).padStart(2, "0")}${img.caption ? ` — ${img.caption}` : ""}`}
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
                <div data-pa-spacer className="h-space-xl" />
              </div>
            </li>
          );
        })}
      </ol>
      <span aria-hidden className="guide-h pointer-events-none absolute inset-x-[var(--content-inset)] bottom-space-5xl" />
    </section>
  );
}
