"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Home: the fixed header is light over the hero's dark projects overlay;
 * this turns it back to ink as soon as the cream starts, at the first
 * SectionGap. Placed right after the hero, whichever section follows.
 */
export default function HeaderAfterHero() {
  useGSAP(() => {
    const header = document.querySelector<HTMLElement>("[data-header]");
    const gap = document.querySelector<HTMLElement>("[data-section-gap]");
    if (!header || !gap) return;
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue("--color-ink").trim();
    const onDark = css.getPropertyValue("--color-on-dark").trim();
    // Only this switch's own tween is replaced: overwrite "auto" would also
    // cut the colour out of the hero's timeline, and the header would stay
    // light on the hero's cream first screen once that reversed.
    let tone: gsap.core.Tween | undefined;
    const toTone = (color: string) => {
      tone?.kill();
      tone = gsap.to(header, { color, duration: 0.4 });
    };
    ScrollTrigger.create({
      trigger: gap,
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
  });
  return null;
}
