import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { revealLines } from "@/components/motion/revealLines";

gsap.registerPlugin(ScrollTrigger);

/*
 * "Cards over the headline": a display headline stays put (sticky) while
 * framed images scroll up over it, each drawing itself in as it arrives.
 * Used by Testimonials and Custom elements on the home page, and the
 * philosophy and team on Studio.
 *
 * Desktop pacing, in % of the screen height scrolled. The headline only
 * starts once its section reaches the top of the screen, rises over REVEAL,
 * then holds alone for HOLD before the first card enters from the bottom.
 * Lay the cards out a screen plus OVER_HEADLINE_DELAY below the section top.
 */
const REVEAL = 25;
const HOLD = 25;
export const OVER_HEADLINE_DELAY = `${REVEAL + HOLD}svh`;

/**
 * The headline rises in line by line. From 1024px, only once the section has
 * reached the top of the screen (the headline is sticky there); below, as
 * the section scrolls in.
 */
export function revealOverHeadline(headline: Element, section: Element) {
  const desktop = window.matchMedia("(min-width: 1024px)").matches;
  return revealLines(
    headline,
    desktop
      ? {
          trigger: section,
          start: "top top",
          end: () => `+=${(window.innerHeight * REVEAL) / 100}`,
          scrub: 0.8,
        }
      : { trigger: section, start: "top 75%", end: "top top", scrub: 0.8 },
  );
}

/**
 * One card drawing itself in as it scrolls up the screen, scrubbed: crop
 * marks, the image wiped in from its bottom edge, then the dimension line.
 * Looks inside `card` for `[data-{prefix}-line='v' | 'h']`,
 * `[data-{prefix}-image]`, `[data-{prefix}-dim-line]` and
 * `[data-{prefix}-tick]`. Returns the timeline so the caller can add its own
 * caption steps (they read well from about 0.7).
 */
export function drawInCard(card: Element, prefix: string) {
  const f = gsap.utils.selector(card);
  const a = (name: string) => `[data-${prefix}-${name}]`;
  return gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: card, start: "top 90%", end: "top 35%", scrub: 0.8 },
    })
    .fromTo(f(`[data-${prefix}-line='v']`), { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, 0)
    .fromTo(f(`[data-${prefix}-line='h']`), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 0)
    .fromTo(
      f(a("image")),
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" },
      0.25,
    )
    .fromTo(f(`${a("image")} img`), { scale: 1.08 }, { scale: 1, duration: 0.9, ease: "power2.out" }, 0.25)
    .fromTo(f(a("dim-line")), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 0.45)
    .fromTo(f(a("tick")), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 0.85);
}
