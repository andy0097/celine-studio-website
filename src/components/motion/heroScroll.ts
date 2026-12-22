import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* How far you scroll before the hero animation plays through on its own. */
const PLAY_THRESHOLD_PX = 8;
/* Height of the wordmark once it has shrunk into the navbar. */
const NAV_LOGO_HEIGHT_PX = 30;

/**
 * The home hero's scroll animation (described in sections/Hero): image to
 * full screen, wordmark into the navbar, then the reference projects.
 * `q` selects inside the hero and its header; `hero` is the pinned section.
 * Call it once the intro has finished; returns the clean-up.
 */
export function buildHeroScroll(q: gsap.utils.SelectorFunc, hero: HTMLElement) {
  const image = q("[data-hero-image]")[0];
  const header = q("[data-header]")[0] as HTMLElement;
  const wordmark = q("[data-wordmark]")[0] as HTMLElement;
  const nav = q("[data-nav]")[0] as HTMLElement;
  const onDark = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-on-dark")
    .trim();

  // Navbar logo: top left, mirroring the nav's inset on the right, with
  // its top aligned to the nav's. Measured from layout offsets (not
  // getBoundingClientRect) so the wordmark's own transform is ignored.
  const box = wordmark.offsetParent as HTMLElement;
  const homeLeft = () => box.offsetLeft + wordmark.offsetLeft;
  const homeTop = () => box.offsetTop + wordmark.offsetTop;
  const navRect = () => nav.getBoundingClientRect();
  const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const tl = gsap
    .timeline({
      paused: true,
      defaults: { ease: "none" },
      onComplete: () => lock.disable(),
      // Back on the first screen the header is always ink, even if
      // another section's tone switch got in the way of the reverse.
      onReverseComplete: () => {
        lock.disable();
        gsap.set(header, { clearProps: "color" });
      },
    })
    // 1. Full height, hero content steps aside
    .fromTo(
      image,
      { "--grow-y": 0 },
      { "--grow-y": 1, duration: 1, ease: "power2.inOut" },
      0,
    )
    .to(
      wordmark,
      {
        transformOrigin: "0 0",
        scale: () => NAV_LOGO_HEIGHT_PX / wordmark.offsetHeight,
        x: () => header.clientWidth - navRect().right - homeLeft(),
        y: () => navRect().top - homeTop(),
        duration: 1,
        ease: "power2.inOut",
      },
      0,
    )
    .to("[data-side-item]", { autoAlpha: 0, duration: 0.4 }, 0)
    // 2. Full width
    .fromTo(
      image,
      { "--grow-x": 0 },
      { "--grow-x": 1, duration: 1, ease: "power2.inOut" },
      1,
    )
    // 3. Projects
    .fromTo(
      "[data-proj-overlay]",
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.6 },
      1.5,
    )
    // Logo and nav switch to light over the dark overlay
    .to(header, { color: onDark, duration: 0.6 }, 1.5)
    .fromTo(
      "[data-proj-guide='v']",
      { autoAlpha: 1, scaleY: 0 },
      { scaleY: 1, duration: 0.8 },
      2,
    )
    .fromTo(
      "[data-proj-guide='h']",
      { autoAlpha: 1, scaleX: 0 },
      { scaleX: 1, duration: 0.8 },
      2,
    )
    .fromTo(
      "[data-proj-row]",
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.12,
        ease: "power2.out",
      },
      2.1,
    )
    .fromTo(
      "[data-proj-panel]",
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.3 },
      2.2,
    )
    .fromTo(
      "[data-proj-panel-inner]",
      { clipPath: "inset(0% 0% 100% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.8,
        ease: "power2.inOut",
      },
      2.3,
    );

  // While it plays, swallow scroll input so the hero stays put until
  // the animation has finished.
  const lock = ScrollTrigger.observe({
    type: "wheel,touch",
    preventDefault: true,
  });
  lock.disable();

  // Re-measure the logo's target after a resize, keeping the progress. Also
  // the header's colour: further down the page the sections there have set it.
  const onRefresh = () => {
    const p = tl.progress();
    const color = header.style.color;
    tl.progress(0).invalidate().progress(p);
    header.style.color = color;
  };
  ScrollTrigger.addEventListener("refresh", onRefresh);

  // Pinned for a short stretch. Past the first few pixels the whole
  // animation plays on its own; back near the top it reverses.
  let forward = false;
  const sync = (scrolled: number) => {
    const next = scrolled > PLAY_THRESHOLD_PX;
    if (next === forward) return;
    forward = next;
    if (reduced) {
      tl.progress(forward ? 1 : 0);
    } else if (forward) {
      lock.enable();
      tl.timeScale(1).play();
    } else {
      tl.timeScale(1.6).reverse();
    }
  };
  ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "+=100%",
    pin: true,
    onUpdate: (self) => sync(self.scroll() - self.start),
    onLeave: () => sync(Infinity),
  });
  // This pin is created after the intro, i.e. after the sections below
  // set up their triggers; re-order and re-measure them around it.
  ScrollTrigger.sort();
  ScrollTrigger.refresh();

  return () => ScrollTrigger.removeEventListener("refresh", onRefresh);
}
