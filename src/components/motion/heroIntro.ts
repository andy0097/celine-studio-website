import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(ScrambleTextPlugin);

export const WORDMARK = ["Celine", "Studio"];
/* Scramble only with the wordmark's own letters so it never looks like noise. */
const SCRAMBLE_CHARS = "CELINSTUDO";
/* Longest we hold the blank screen waiting for fonts and images. */
const ASSET_TIMEOUT_MS = 3000;

function waitForImage(img: HTMLImageElement | null) {
  if (!img) return Promise.resolve();
  if (img.complete && img.naturalWidth) return img.decode().catch(() => {});
  return new Promise<void>((resolve) => {
    img.addEventListener("load", () => resolve(), { once: true });
    img.addEventListener("error", () => resolve(), { once: true });
  });
}

/** Resolves once the fonts and the hero's drawing and photo are ready, or after ASSET_TIMEOUT_MS. */
export function heroAssetsReady(q: gsap.utils.SelectorFunc) {
  return Promise.race([
    Promise.all([
      document.fonts.ready,
      waitForImage(q("[data-sketch] img")[0] as HTMLImageElement),
      waitForImage(q("[data-project-photo='0']")[0] as HTMLImageElement),
    ]),
    new Promise((resolve) => setTimeout(resolve, ASSET_TIMEOUT_MS)),
  ]);
}

/** The home hero's loading intro (steps in sections/Hero). `q` selects inside the hero and its header. */
export function playHeroIntro(q: gsap.utils.SelectorFunc, onDone: () => void) {
  const wordmark = q("[data-wordmark]")[0] as HTMLElement;
  const lines = q("[data-wordmark-line]");
  const navItems = q("[data-nav-item]");
  const pen = q("[data-pen]");
  const sketch = q("[data-sketch]");
  const photo = q("[data-photo]");
  const photoInner = q("[data-project-photo='0']");

  // FLIP: measure the wordmark in its final place, then offset it to
  // the centre of the viewport and let the timeline bring it home.
  const r = wordmark.getBoundingClientRect();
  const dx = window.innerWidth / 2 - (r.left + r.width / 2);
  const dy = window.innerHeight / 2 - (r.top + r.height / 2);
  gsap.set(wordmark, { x: dx, y: dy, autoAlpha: 1 });
  gsap.set(lines, { textContent: "" });
  gsap.set(navItems, { textContent: "" });

  const tl = gsap.timeline({
    defaults: { ease: "power3.inOut" },
    onComplete: () => {
      gsap.set(wordmark, { clearProps: "transform" });
      onDone();
    },
  });

  // 1. Wordmark scrambles in, centred
  lines.forEach((line, i) => {
    tl.to(
      line,
      {
        duration: 1.3,
        ease: "none",
        scrambleText: {
          text: WORDMARK[i].toUpperCase(),
          chars: SCRAMBLE_CHARS,
          revealDelay: 0.35,
          speed: 0.45,
        },
      },
      0.2 + i * 0.3,
    );
  });

  // 2. The drawing is drawn top to bottom behind it; the pen line leads
  tl.fromTo(
    "[data-image-frame]",
    { autoAlpha: 1, clipPath: "inset(0% 0% 100% 0%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.6,
      ease: "power2.inOut",
    },
    0.7,
  ).fromTo(
    pen,
    { autoAlpha: 1, top: "0%" },
    { top: "100%", duration: 1.6, ease: "power2.inOut" },
    0.7,
  );

  // 3. Guides draw on, nav scrambles in
  tl.fromTo(
    "[data-guide='v']",
    { autoAlpha: 1, scaleY: 0 },
    { scaleY: 1, duration: 1.4, stagger: 0.12 },
    2.0,
  ).fromTo(
    "[data-guide='h']",
    { autoAlpha: 1, scaleX: 0 },
    { scaleX: 1, duration: 1.4 },
    2.0,
  );
  navItems.forEach((item, i) => {
    tl.set(item, { autoAlpha: 1 }, 2.3 + i * 0.08).to(
      item,
      {
        duration: 0.8,
        ease: "none",
        scrambleText: {
          text: (item.getAttribute("aria-label") ?? "").toUpperCase(),
          chars: "upperCase",
          speed: 0.6,
        },
      },
      2.3 + i * 0.08,
    );
  });

  // 4. Wordmark travels to its place in the layout
  tl.to(wordmark, { x: 0, y: 0, duration: 1.4 }, 2.4);

  // 5. Drawing turns into the render (pen sweeps back up)
  tl.fromTo(
    photo,
    { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5 },
    3.0,
  )
    .fromTo(
      photoInner,
      { scale: 1.08 },
      { scale: 1, duration: 1.8, ease: "power3.out" },
      3.0,
    )
    .to(sketch, { scale: 1.04, duration: 1.5 }, 3.0)
    .to(pen, { top: "0%", duration: 1.5 }, 3.0)
    .to(pen, { autoAlpha: 0, duration: 0.3, ease: "none" }, 4.3);

  // 6. The rest of the page
  tl.fromTo(
    "[data-side-item]",
    { autoAlpha: 0, y: 16 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: "power3.out",
    },
    3.7,
  );
}
