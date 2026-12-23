"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { isCompact, prefersReducedMotion } from "@/components/motion/compact";
import { OVER_HEADLINE_DELAY, revealOverHeadline } from "@/components/motion/overHeadline";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* There is more to read here than one headline, so it holds a little longer
   than the other "over the headline" sections before it is covered. */
const EXTRA_HOLD = "25svh";

/**
 * A statement that stays on screen (sticky) while `children` scroll up over
 * it: a centred display headline, then on the four right-hand columns a
 * short summary and the principles, numbered between dotted lines. The text is let go
 * together with the end of `children`, so it never shows again underneath.
 * On phones and tablets, where `children` is a carousel, everything stacks
 * and scrolls normally. With
 * prefers-reduced-motion everything is simply shown.
 */
export default function StatementBehind({
  id,
  title,
  text,
  points,
  border,
  children,
}: {
  id: string;
  title: string;
  text?: string | null;
  points: string[];
  /** Rendered first inside the section, e.g. a SectionBorder. */
  border?: ReactNode;
  /** What scrolls up over the statement; without it the statement scrolls normally. */
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const section = root.current!;
      const q = gsap.utils.selector(section);
      revealOverHeadline(q("[data-statement-title]")[0], section, !isCompact());

      // Summary and principles follow the headline
      const aside = q("[data-statement-aside]")[0];
      const desktop = !isCompact();
      gsap.fromTo(
        aside.children,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: desktop
            ? {
                trigger: section,
                start: () => `top+=${window.innerHeight * 0.12} top`,
                end: () => `+=${window.innerHeight * 0.18}`,
                scrub: 0.8,
              }
            : { trigger: aside, start: "top 88%", end: "top 55%", scrub: 0.8 },
        },
      );
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative"
      style={{ "--s-delay": `calc(${OVER_HEADLINE_DELAY} + ${EXTRA_HOLD})` } as CSSProperties}
    >
      {border}
      <section aria-labelledby={`${id}-title`} className={`pt-space-5xl ${children ? "desktop:sticky desktop:top-0 desktop:h-svh desktop:pt-[11svh]" : "pb-space-5xl"}`}>
        <div className="container-page grid-12 gap-y-space-lg">
          {/* Also sized by the screen's height, so the text below it fits */}
          <h2
            id={`${id}-title`}
            data-statement-title
            className="type-display col-span-12 text-center text-balance lg:text-[length:clamp(64px,min(11.4vw,18.2svh),164px)]"
          >
            {title}
          </h2>
          <div data-statement-aside className="col-span-12 flex flex-col gap-space-lg lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9">
            {text && <p className="type-link-list text-pretty">{text}</p>}
            <ol className="border-b border-dashed border-ink/20">
              {points.map((point, i) => (
                <li key={point} className={`flex items-center gap-space-lg border-t border-dashed py-space-sm ${i === 0 ? "border-ink/50" : "border-ink/20"}`}>
                  <span className="type-label w-10 shrink-0 text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="type-link-list">{point}</h3>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      {children && <div className="relative z-10 mt-space-4xl desktop:mt-[var(--s-delay)]">{children}</div>}
    </div>
  );
}
