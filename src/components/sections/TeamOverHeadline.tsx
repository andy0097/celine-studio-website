"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { OVER_HEADLINE_DELAY, revealOverHeadline } from "@/components/motion/overHeadline";
import { CropMarks } from "@/components/elements/drawing";
import type { StudioContent } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export type TeamMember = NonNullable<NonNullable<StudioContent["team"]>["members"]>[number];

/* A right card sits this far below its left neighbour (as in Testimonials). */
const STAGGER = "382px";
/* Space between the two columns, which sit centred as a pair. The crop marks
   between them stop halfway, so they never run over the other portrait. */
const GAP = "43px";

/**
 * The team, in the layout of the home page's Testimonials: the centred
 * display headline rises in and stays put (sticky) while the framed
 * portraits scroll up over it in two staggered columns, set close together. The headline's
 * pacing is motion/overHeadline; the portraits draw themselves in through
 * PageMotion ([data-frame]). Without a portrait, the initial stands in.
 * Under 1024px it is a single column and the headline scrolls normally.
 * With prefers-reduced-motion everything is simply shown.
 */
export default function TeamOverHeadline({
  id,
  title,
  members,
  children,
}: {
  id: string;
  title: string;
  members: TeamMember[];
  /** Rendered first inside the section, e.g. a SectionBorder. */
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const section = root.current!;
      revealOverHeadline(section.querySelector("[data-team-headline]")!, section);
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-labelledby={`${id}-title`}
      className="relative w-full overflow-clip"
      style={{ "--t-stagger": members.length > 1 ? STAGGER : "0px", "--t-gap": GAP, "--t-delay": OVER_HEADLINE_DELAY } as CSSProperties}
    >
      {children}

      {/* Headline: sticky on desktop so the portraits scroll up over it */}
      <div className="pt-space-5xl lg:sticky lg:top-0 lg:h-svh lg:pt-[23svh]">
        <div className="container-page">
          <h2 id={`${id}-title`} data-team-headline className="type-display mx-auto max-w-[1192px] text-center">
            {title}
          </h2>
        </div>
      </div>

      {/* Bottom space is padding on the list, not the section: section
          padding would release the sticky headline before the last portrait
          has passed. */}
      <ul className="container-page relative z-10 mt-space-4xl grid grid-cols-1 gap-y-space-5xl pb-space-5xl lg:mt-[var(--t-delay)] lg:grid-cols-[repeat(2,minmax(0,440px))] lg:justify-center lg:gap-x-[var(--t-gap)] lg:gap-y-[226px] lg:pb-[calc(124px+var(--t-stagger))]">
        {members.map((person, i) => {
          const right = i % 2 === 1;
          return (
            <li
              key={person._id}
              data-frame
              className={`w-[min(440px,calc(100%-2*var(--frame-overshoot-outer)))] justify-self-center [--side-l:var(--frame-overshoot-outer)] [--side-r:var(--frame-overshoot-outer)] lg:w-full ${
                right
                  ? "lg:relative lg:top-[var(--t-stagger)] lg:[--side-l:calc(var(--t-gap)/2)]"
                  : "lg:[--side-r:calc(var(--t-gap)/2)]"
              }`}
            >
              <div className="relative aspect-[440/550]">
                <div data-frame-image aria-hidden className="absolute inset-0 flex items-center justify-center overflow-clip bg-surface-alt">
                  {person.portrait?.src ? (
                    <Image
                      src={person.portrait.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 440px, 90vw"
                      className="object-cover"
                      style={{ objectPosition: objectPosition(person.portrait) }}
                    />
                  ) : (
                    <span className="type-display leading-none text-ink">{person.name.charAt(0)}</span>
                  )}
                </div>
                <CropMarks ovL="var(--side-l)" ovR="var(--side-r)" dimension={`FIG. ${String(i + 1).padStart(2, "0")}`} />
              </div>

              {/* Cream backing so the text reads cleanly over the headline */}
              <div data-frame-text className="flex flex-col gap-space-md bg-surface pt-[20px] pb-space-xs">
                <div className="flex flex-col gap-space-2xs">
                  <h3 className="type-lead">{person.name}</h3>
                  <p className="type-label text-ink-muted">{person.role}</p>
                </div>
                <p className="type-body">{person.bio}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
