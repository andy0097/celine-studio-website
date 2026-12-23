"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import FramedImage from "@/components/elements/FramedImage";
import SectionIntro from "@/components/elements/SectionIntro";
import { OVER_HEADLINE_DELAY, revealOverHeadline } from "@/components/motion/overHeadline";
import type { SectionButton } from "@/sanity/lib/content-types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* A right card sits this far below its left neighbour (Paper "06 Testimonials", 1440 wide). */
const STAGGER = "382px";

/**
 * A centred display headline that rises in and stays put (sticky) while two
 * staggered columns of framed cards scroll up over it. The base of
 * Testimonials (home) and TeamOverHeadline (Studio), which pass their
 * HeadlineCards and any motion of their own.
 * Under 1024px it is a single column and the headline scrolls normally.
 * With prefers-reduced-motion everything is simply shown.
 */
export default function CardsOverHeadline({
  id,
  title,
  text,
  button,
  stagger = true,
  gap,
  className = "",
  listClassName,
  before,
  motion,
  children,
}: {
  id: string;
  title: string;
  text?: string | null;
  button?: SectionButton | null;
  /** Off when there is only one card. */
  stagger?: boolean;
  /** Space between the columns, for cards that need it (--t-gap). */
  gap?: string;
  className?: string;
  /** The list's columns. */
  listClassName: string;
  /** Rendered first inside the section: guides, a SectionBorder. */
  before?: ReactNode;
  /** More motion for this section; `q` selects inside it. Skipped with reduced motion. */
  motion?: (q: gsap.utils.SelectorFunc, section: HTMLElement) => void;
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const section = root.current!;
      const q = gsap.utils.selector(section);
      revealOverHeadline(q("[data-over-headline]")[0], section);
      motion?.(q, section);
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative w-full overflow-clip ${className}`}
      style={{ "--t-stagger": stagger ? STAGGER : "0px", "--t-gap": gap, "--t-delay": OVER_HEADLINE_DELAY } as CSSProperties}
    >
      {before}

      {/* Headline: sticky on desktop so the cards scroll up over it */}
      <div className="pt-space-5xl lg:sticky lg:top-0 lg:h-svh lg:pt-[23svh]">
        <div className="container-page">
          <h2 id={`${id}-title`} data-over-headline className="type-display mx-auto max-w-[1192px] text-center">
            {title}
          </h2>
          <SectionIntro centred text={text} button={button} className="pt-space-xl" />
        </div>
      </div>

      {/* Desktop: the list starts a screen (the sticky headline) plus
          --t-delay below the section top, so the first card only enters once
          the headline has risen and held.
          Bottom space is padding on the list, not the section: the sticky
          headline stops at the section's content edge, and section padding
          would release it before the last card has passed. */}
      <ul className={`container-page relative z-10 mt-space-4xl gap-y-space-5xl pb-space-5xl lg:mt-[var(--t-delay)] lg:gap-y-[226px] lg:pb-[calc(124px+var(--t-stagger))] ${listClassName}`}>
        {children}
      </ul>
    </section>
  );
}

/** A 440 × 550 framed image with its FIG. number, as the cards above use it. */
export function HeadlineCardImage({ index, className, children }: { index: number; className?: string; children: ReactNode }) {
  return (
    <FramedImage
      aspect="aspect-[440/550]"
      ovL="var(--side-l)"
      ovR="var(--side-r)"
      dimension={`FIG. ${String(index + 1).padStart(2, "0")}`}
      className={`bg-surface-alt ${className ?? ""}`}
    >
      {children}
    </FramedImage>
  );
}

/** Classes every card's list item shares; --side-l / --side-r is how far its crop marks run past the image. */
export const CARD_ITEM =
  "w-[min(440px,calc(100%-2*var(--frame-overshoot-outer)))] justify-self-center [--side-l:var(--frame-overshoot-outer)] [--side-r:var(--frame-overshoot-outer)]";
