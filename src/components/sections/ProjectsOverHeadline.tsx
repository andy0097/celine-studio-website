"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { caseLink } from "@/i18n/links";
import { revealLines } from "@/components/motion/revealLines";
import type { CaseStudyCard } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Where each card sits, cycling left / right / centre on the 12-column grid
 * (the same thirds and crop-mark overshoots as the home page's custom
 * elements). ovL / ovR: how far the top and bottom crop marks run past the
 * image.
 */
const PLACEMENT = [
  { className: "lg:col-start-1 lg:justify-self-start lg:ml-[var(--frame-overshoot-outer)]", ovL: "var(--frame-overshoot-outer)", ovR: "var(--frame-overshoot-inner)" },
  { className: "lg:col-start-9 lg:justify-self-end lg:mr-[var(--frame-overshoot-outer)]", ovL: "var(--frame-overshoot-inner)", ovR: "var(--frame-overshoot-outer)" },
  { className: "lg:col-start-5 lg:justify-self-center", ovL: "var(--frame-overshoot-inner)", ovR: "var(--frame-overshoot-inner)" },
];

/**
 * "Completed projects", in the layout of the home page's custom elements:
 * the display headline stays centred in the background (sticky) while the
 * project cards scroll up over it in a cascade, left / right / centre.
 * As each card comes in, its crop marks draw on, the photo is wiped in from
 * its bottom edge, then the dimension line and caption appear. A card links
 * to its case study when there is one; hovering wipes the photo into its
 * sketch. With prefers-reduced-motion everything is simply shown.
 */
export default function ProjectsOverHeadline({
  id,
  title,
  projects,
  children,
}: {
  id?: string;
  title: string;
  projects: CaseStudyCard[];
  /** Rendered first inside the section, e.g. a SectionBorder. */
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  const t = useTranslations("Common");

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const section = root.current!;
      const q = gsap.utils.selector(section);

      // Headline rises in line by line as the section arrives
      revealLines(q("[data-poh-headline]")[0], {
        trigger: section,
        start: "top 75%",
        end: "top 15%",
        scrub: 0.8,
      });

      // Each card draws itself in as it scrolls up over the headline
      q("[data-poh-card]").forEach((card) => {
        const f = gsap.utils.selector(card);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: card, start: "top 95%", end: "top 35%", scrub: 0.8 },
        });
        tl.fromTo(f("[data-poh-line='v']"), { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, 0)
          .fromTo(f("[data-poh-line='h']"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 0)
          .fromTo(
            f("[data-poh-image]"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" },
            0.25,
          )
          .fromTo(f("[data-poh-image] img"), { scale: 1.08 }, { scale: 1, duration: 0.9, ease: "power2.out" }, 0.25)
          .fromTo(f("[data-poh-dim-line]"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 0.45)
          .fromTo(f("[data-poh-tick]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 0.85)
          .fromTo(f("[data-poh-caption]"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.7);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id={id} aria-labelledby={id ? `${id}-title` : undefined} className="relative mt-space-4xl">
      {children}

      {/* Background: the headline, held at the centre of the screen */}
      <div className="sticky top-0 flex h-svh min-h-[640px] items-center justify-center overflow-clip">
        <h2
          id={id ? `${id}-title` : undefined}
          data-poh-headline
          className="type-display w-[min(918px,calc(100%-2*var(--content-inset)))] text-center"
        >
          {title}
        </h2>
      </div>

      {/* Foreground: the cards, pulled up over the headline and scrolling past it */}
      <ol className="container-page relative z-10 -mt-[max(100svh,640px)] flex flex-col gap-space-4xl pt-[70svh] pb-[45svh] lg:grid-12 lg:gap-y-0">
        {projects.map((p, i) => {
          const place = PLACEMENT[i % PLACEMENT.length];
          const href = caseLink(p);
          const number = p.number ?? String(i + 1).padStart(2, "0");
          const meta = [p.location, p.year].filter(Boolean).join(" — ");
          const card = (
            <>
              <div className="relative aspect-[320/420]">
                <div data-poh-image className="absolute inset-0 overflow-clip bg-surface-alt">
                  {p.image?.src && (
                    <Image
                      src={p.image.src}
                      alt={p.image.alt ?? ""}
                      fill
                      sizes="(min-width: 1024px) 360px, 100vw"
                      className="object-cover"
                      style={{ objectPosition: objectPosition(p.image) }}
                    />
                  )}
                  {p.image?.sketch && (
                    <div
                      aria-hidden
                      className="absolute inset-0 [clip-path:inset(100%_0_0_0)] transition-[clip-path] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:[clip-path:inset(0)] group-focus-visible:[clip-path:inset(0)] motion-reduce:transition-none"
                    >
                      <Image src={p.image.sketch} alt="" fill sizes="(min-width: 1024px) 360px, 100vw" className="bg-surface object-cover" />
                    </div>
                  )}
                </div>

                {/* Crop marks */}
                <div aria-hidden className="pointer-events-none">
                  <span data-poh-line="v" className="guide-v absolute top-[calc(-1*var(--frame-overshoot-top))] bottom-[calc(-1*var(--frame-overshoot-bottom))] left-0 origin-top" />
                  <span data-poh-line="v" className="guide-v absolute top-[calc(-1*var(--frame-overshoot-top))] bottom-[calc(-1*var(--frame-overshoot-bottom))] right-0 origin-top" />
                  <span data-poh-line="h" className="guide-h absolute top-0 right-[calc(-1*var(--ov-r))] left-[calc(-1*var(--ov-l))] origin-left" />
                  <span data-poh-line="h" className="guide-h absolute bottom-0 right-[calc(-1*var(--ov-r))] left-[calc(-1*var(--ov-l))] origin-left" />

                  {/* Dimension line with diagonal end ticks */}
                  <div className="absolute inset-x-0 top-[calc(-1*var(--dimension-line-offset))]">
                    <span data-poh-dim-line className="absolute inset-x-0 top-0 h-[var(--stroke-hairline)] origin-left bg-ink" />
                    <span data-poh-tick className="absolute top-0 left-0 h-[var(--stroke-hairline)] w-[calc(var(--dimension-tick)*1.4142)] -translate-x-1/2 -rotate-45 bg-ink" />
                    <span data-poh-tick className="absolute top-0 left-full h-[var(--stroke-hairline)] w-[calc(var(--dimension-tick)*1.4142)] -translate-x-1/2 -rotate-45 bg-ink" />
                  </div>
                </div>
              </div>

              {/* Backed with the surface so it stays legible where it crosses the headline */}
              <div data-poh-caption className="mt-[var(--caption-gap)] flex flex-col gap-space-xs bg-surface pb-space-xs">
                <div className="flex items-baseline justify-between gap-space-md">
                  <span className="type-label">
                    {number} — {p.title}
                  </span>
                  {href ? (
                    <span className="type-label shrink-0 border-b border-ink">{t("view")}</span>
                  ) : (
                    <span className="type-label shrink-0 text-ink-subtle">{t("caseStudySoon")}</span>
                  )}
                </div>
                {meta && <p className="type-label text-ink-muted">{meta}</p>}
              </div>
            </>
          );
          return (
            <li
              key={p._id}
              data-poh-card
              className={`relative w-full lg:col-span-4 lg:row-span-1 lg:w-[min(calc(100%-var(--frame-overshoot-outer)),360px)] ${place.className} ${
                i > 0 ? "lg:-mt-[18svh]" : ""
              }`}
              style={{ gridRowStart: i + 1, "--ov-l": place.ovL, "--ov-r": place.ovR } as CSSProperties}
            >
              {href ? (
                <Link href={href} className="group block">
                  {card}
                </Link>
              ) : (
                <div className="group">{card}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
