"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/** A close-up of a piece the studio designed (homePage.customElements in Sanity). 3:4 detail shots. */
export type CustomElement = { key: string; number: string; title: string; image: { src: string; alt: string; position?: string } };
import { OVER_HEADLINE_DELAY, drawInCard, revealOverHeadline } from "@/components/motion/overHeadline";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Placement of the three images from 1024px, one per 4-column third of the
 * grid (Paper design, 1440 wide): the outer two 30px in from the content
 * edge, the middle one centred, at the design's 320 × 420. They share one
 * row and cascade down left / centre / right, STEP apart, so they scroll up
 * over the headline one after another (as the testimonials do).
 * ovL / ovR: how far the top and bottom crop marks run past the image.
 */
const STEP = "32svh";
const PLACEMENT = [
  { className: "lg:justify-self-start lg:ml-[var(--frame-overshoot-outer)]", step: 0, ovL: "var(--frame-overshoot-outer)", ovR: "var(--frame-overshoot-inner)" },
  { className: "lg:justify-self-center", step: 1, ovL: "var(--frame-overshoot-inner)", ovR: "var(--frame-overshoot-inner)" },
  { className: "lg:justify-self-end lg:mr-[var(--frame-overshoot-outer)]", step: 2, ovL: "var(--frame-overshoot-inner)", ovR: "var(--frame-overshoot-outer)" },
];

/**
 * "Custom elements that we have designed", with the testimonials' motion
 * (src/components/motion/overHeadline.ts).
 * 1. The page guides keep drawing down from the section above. Once the
 *    section reaches the top of the screen, the headline rises in line by
 *    line, holds alone for a moment, then stays put (sticky) while the three
 *    images scroll up over it, left / centre / right.
 * 2. Each image draws itself in as it enters, scrubbed by scroll: crop marks,
 *    the image wiped in from its bottom edge, the dimension line, the caption.
 * Under 1024px it is a single column and the headline scrolls normally.
 * With prefers-reduced-motion everything is simply shown.
 */
export default function CustomElements({ title, items: CUSTOM_ELEMENTS }: { title: string; items: CustomElement[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const q = gsap.utils.selector(section);

      // The fixed header is light over the dark projects overlay; back to ink here.
      const header = document.querySelector<HTMLElement>("[data-header]");
      const css = getComputedStyle(document.documentElement);
      const ink = css.getPropertyValue("--color-ink").trim();
      const onDark = css.getPropertyValue("--color-on-dark").trim();
      if (header) {
        // Switch as soon as the cream starts: at the SectionGap above, if any.
        // Only this switch's own tween is replaced: overwrite "auto" would also
        // cut the colour out of the hero's timeline, and the header would stay
        // light on the hero's cream first screen once that reversed.
        const prev = section.previousElementSibling;
        let tone: gsap.core.Tween | undefined;
        const toTone = (color: string) => {
          tone?.kill();
          tone = gsap.to(header, { color, duration: 0.4 });
        };
        ScrollTrigger.create({
          trigger: prev?.matches("[data-section-gap]") ? prev : section,
          start: "top 64px",
          onEnter: () => toTone(ink),
          // Back up over the hero: light only while its dark projects overlay
          // is showing (not after a jump to the top, where it is reversing).
          onLeaveBack: () => {
            const overlay = document.querySelector("[data-proj-overlay]");
            const overlayShown = overlay && Number(getComputedStyle(overlay).opacity) > 0.5;
            toTone(overlayShown && window.scrollY > 8 ? onDark : ink);
          },
        });
      }

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // 1a. Guides continue down from the section above, their ends
      // following the bottom of the screen
      gsap.fromTo(
        q("[data-ce-guide]"),
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "bottom bottom", scrub: true },
        },
      );

      // 1b. Headline rises in line by line (desktop: once the section has
      // reached the top; the images are spaced to arrive after the hold)
      revealOverHeadline(q("[data-ce-headline]")[0], section);

      // 2. Each image, as it enters
      q("[data-ce-figure]").forEach((figure) => {
        drawInCard(figure, "ce").fromTo(
          gsap.utils.selector(figure)("figcaption"),
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
          0.7,
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="custom-elements"
      aria-labelledby="custom-elements-title"
      className="relative w-full overflow-clip bg-surface"
      style={{ "--ce-delay": OVER_HEADLINE_DELAY, "--ce-step": STEP } as CSSProperties}
    >
      {/* Page guides, continuing from the section above */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span data-ce-guide className="guide-v absolute top-0 bottom-0 left-[var(--page-guide)] origin-top" />
        <span data-ce-guide className="guide-v absolute top-0 bottom-0 right-[var(--page-guide)] origin-top" />
      </div>

      {/* Headline: sticky at the centre of the screen on desktop, so the
          images scroll up over it */}
      <div className="pt-space-5xl lg:sticky lg:top-0 lg:flex lg:h-svh lg:min-h-[640px] lg:items-center lg:justify-center lg:pt-0">
        <h2
          id="custom-elements-title"
          data-ce-headline
          className="type-display mx-auto w-[min(918px,calc(100%-2*var(--content-inset)))] text-center"
        >
          {title}
        </h2>
      </div>

      {/* The images. Desktop: they start a screen (the sticky headline) plus
          --ce-delay below the section top, so the first only enters once the
          headline has risen and held. Bottom space is padding on the grid,
          not the section, so the headline stays until the last caption has
          passed it. */}
      <div className="container-page grid-12 relative z-10 mt-space-4xl items-start gap-y-space-5xl pb-space-5xl lg:mt-[var(--ce-delay)] lg:pb-[25svh]">
        {CUSTOM_ELEMENTS.map((item, i) => {
          const p = PLACEMENT[i % PLACEMENT.length];
          return (
            <figure
              key={item.key}
              data-ce-figure
              className={`relative col-span-12 w-[min(320px,calc(100%-2*var(--frame-overshoot-outer)))] justify-self-center lg:col-span-4 lg:row-start-1 lg:mt-[calc(var(--ce-step)*var(--ce-i))] lg:w-[min(calc(100%-var(--frame-overshoot-outer)),320px)] ${p.className}`}
              style={{ "--ce-i": p.step, "--ov-l": p.ovL, "--ov-r": p.ovR } as CSSProperties}
            >
              <div className="relative aspect-[320/420]">
                <div data-ce-image className="absolute inset-0 overflow-clip">
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    sizes="(min-width: 1024px) 320px, 90vw"
                    className="object-cover"
                    style={{ objectPosition: item.image.position }}
                  />
                </div>

                {/* Crop marks */}
                <div aria-hidden className="pointer-events-none">
                  <span data-ce-line="v" className="guide-v absolute top-[calc(-1*var(--frame-overshoot-top))] bottom-[calc(-1*var(--frame-overshoot-bottom))] left-0 origin-top" />
                  <span data-ce-line="v" className="guide-v absolute top-[calc(-1*var(--frame-overshoot-top))] bottom-[calc(-1*var(--frame-overshoot-bottom))] right-0 origin-top" />
                  <span data-ce-line="h" className="guide-h absolute top-0 right-[calc(-1*var(--ov-r))] left-[calc(-1*var(--ov-l))] origin-left" />
                  <span data-ce-line="h" className="guide-h absolute bottom-0 right-[calc(-1*var(--ov-r))] left-[calc(-1*var(--ov-l))] origin-left" />

                  {/* Dimension line with diagonal end ticks */}
                  <div className="absolute inset-x-0 top-[calc(-1*var(--dimension-line-offset))]">
                    <span data-ce-dim-line className="absolute inset-x-0 top-0 h-[var(--stroke-hairline)] origin-left bg-ink" />
                    <span data-ce-tick className="absolute top-0 left-0 h-[var(--stroke-hairline)] w-[calc(var(--dimension-tick)*1.4142)] -translate-x-1/2 -rotate-45 bg-ink" />
                    <span data-ce-tick className="absolute top-0 left-full h-[var(--stroke-hairline)] w-[calc(var(--dimension-tick)*1.4142)] -translate-x-1/2 -rotate-45 bg-ink" />
                  </div>
                </div>
              </div>
              {/* Backed with the surface so it reads cleanly over the headline */}
              <figcaption className="type-label mt-[var(--caption-gap)] bg-surface pb-space-xs">
                {item.number} — {item.title}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
