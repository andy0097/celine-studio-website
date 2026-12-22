import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COMPACT, prefersReducedMotion } from "./compact";

gsap.registerPlugin(ScrollTrigger);

/**
 * Rows that open by themselves on phones and tablets: each `panel` opens
 * under its `head` when that heading, scrolling up, reaches the middle of the
 * screen (or takes keyboard focus). A panel then stays open, so nothing above
 * the reader ever changes height and the page never jumps under their finger.
 * `onOpen` adds the section's own motion. Panels are closed by CSS
 * (`h-0 overflow-hidden compact:invisible`) and close again when the window becomes a desktop one. Returns the clean-up.
 */
export function openAtMiddle(
  rows: { head: HTMLElement; panel: HTMLElement }[],
  onOpen?: (panel: HTMLElement, instant: boolean) => void,
) {
  const mm = gsap.matchMedia();
  mm.add(COMPACT, () => {
    const panels = rows.map((row) => row.panel);
    const opened = new Set<Element>();
    gsap.set(panels, { clearProps: "height,visibility" });

    const open = (head: Element) => {
      const row = rows.find((r) => r.head === head);
      if (!row || opened.has(head)) return;
      opened.add(head);
      observer.unobserve(head);

      // Already scrolled past (a page reopened further down): open at once and hold the view still
      const passed = head.getBoundingClientRect().bottom < 0;
      const instant = passed || prefersReducedMotion();
      gsap.set(row.panel, { visibility: "visible" });
      onOpen?.(row.panel, instant);
      if (!instant) {
        // The sections below have moved: re-measure them, once scrolling stops
        gsap.to(row.panel, { height: "auto", duration: 0.8, ease: "power3.inOut", overwrite: true, onComplete: () => ScrollTrigger.refresh(true) });
        return;
      }
      const page = document.documentElement;
      page.style.overflowAnchor = "none"; // the browser's own correction would double this one
      gsap.set(row.panel, { height: "auto" });
      if (passed) window.scrollBy({ top: row.panel.offsetHeight, behavior: "instant" });
      page.style.overflowAnchor = "";
      ScrollTrigger.refresh(true);
    };

    // Watches the upper half of the screen, and everything above it
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && open(e.target)),
      { rootMargin: "1000000px 0px -50% 0px" },
    );
    const onFocus = (e: FocusEvent) => open(e.currentTarget as Element);
    rows.forEach(({ head }) => {
      observer.observe(head);
      head.addEventListener("focusin", onFocus);
    });

    return () => {
      observer.disconnect();
      rows.forEach(({ head }) => head.removeEventListener("focusin", onFocus));
      gsap.killTweensOf(panels);
      gsap.set(panels, { clearProps: "height,visibility" });
    };
  });
  return () => mm.revert();
}
