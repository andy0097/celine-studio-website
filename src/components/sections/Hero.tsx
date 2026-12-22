"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import ProjectsOverlay from "./ProjectsOverlay";
import { revealOnTop } from "@/components/motion/stack";
import type { Href } from "@/i18n/links";
import type { SectionButton } from "@/sanity/lib/content-types";
import type { SketchImageData } from "@/components/elements/SketchImage";
import ActionLink from "@/components/elements/ActionLink";
import PageGuides from "@/components/elements/PageGuides";
import MainNav from "@/components/layout/MainNav";
import { WORDMARK, heroAssetsReady, playHeroIntro } from "@/components/motion/heroIntro";
import { buildHeroScroll } from "@/components/motion/heroScroll";

gsap.registerPlugin(useGSAP);

/** A reference project over the hero image (homePage.hero.slides in Sanity). */
export type HeroSlide = {
  key: string;
  number: string;
  title: string;
  location: string;
  photo: SketchImageData;
  /** Framed image beside the list: the sketch, or a detail crop. */
  panel: string | null;
  href: Href | null;
};

/**
 * Home hero, with the loading intro built into it:
 * 1. Blank cream screen. "CELINE / STUDIO" scrambles in at the centre.
 * 2. Behind it, the line drawing of the room is drawn top to bottom.
 * 3. The page guides draw on and the nav scrambles in.
 * 4. The wordmark travels to its place in the layout (FLIP).
 * 5. The drawing turns into the render, then the tagline and CTA appear.
 * With prefers-reduced-motion the final layout is shown immediately.
 *
 * Then, once you scroll a few pixels, it plays through on its own (scroll
 * input is held until it finishes; scrolling back to the top reverses it):
 * 1. The image grows to the full height of the screen while the wordmark
 *    shrinks into the navbar (top left) and the
 *    tagline fades out; then it grows to the full width.
 * 2. The reference projects appear over it: overlay, guides, list, panel.
 * Hovering a project swaps the background photo (here) and the panel image
 * (ProjectsOverlay).
 *
 * The wordmark and nav live in a fixed header layer outside the pinned
 * section, so they stay on screen for the rest of the page. The motion itself
 * is in motion/heroIntro and motion/heroScroll.
 */
export default function Hero({ tagline, button, slides }: { tagline: string; button: SectionButton | null | undefined; slides: HeroSlide[] }) {
  const scope = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const photoZ = useRef(slides.length);
  const shownActive = useRef(0);

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(scope);
      let stopScroll: (() => void) | undefined;
      const buildScroll = contextSafe!(() => {
        stopScroll = buildHeroScroll(q, root.current!);
      });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        buildScroll();
        return () => stopScroll?.();
      }

      const html = document.documentElement;
      const unlock = () => html.classList.remove("is-intro");
      window.scrollTo(0, 0);
      html.classList.add("is-intro");

      const play = contextSafe!(() =>
        playHeroIntro(q, () => {
          unlock();
          buildScroll();
        }),
      );

      // Hold the blank screen until everything the intro needs is loaded
      let cancelled = false;
      heroAssetsReady(q).then(() => {
        if (!cancelled) play();
      });

      return () => {
        cancelled = true;
        unlock();
        stopScroll?.();
      };
    },
    { scope },
  );

  // Hovered project: its photo fades in over the current one
  useGSAP(
    () => {
      // Skip unchanged index (incl. Strict Mode's second mount run), which
      // would otherwise force photo 0 visible before the intro reveals it.
      if (shownActive.current === active) return;
      shownActive.current = active;
      revealOnTop(
        gsap.utils.toArray("[data-project-photo]", root.current),
        active,
        photoZ,
        { opacity: 0, scale: 1.04 },
        { opacity: 1, scale: 1, duration: 1, ease: "power2.out" },
      );
    },
    { dependencies: [active], scope: root },
  );

  return (
    <div ref={scope}>
      <section
        ref={root}
        className="relative h-svh min-h-[640px] w-full overflow-clip bg-surface"
      >
        {/* Page guides + section top border */}
        <PageGuides vertical={{ "data-intro": true, "data-guide": "v" }} border={{ "data-intro": true, "data-guide": "h" }} />

        {/* Image: line drawing underneath, render on top */}
        <div
          data-hero-image
          className="hero-image absolute left-1/2 -translate-x-1/2"
        >
          <div
            data-intro
            data-image-frame
            className="absolute inset-0 overflow-clip"
          >
            <div data-sketch className="absolute inset-0">
              <Image
                src={slides[0]?.photo.sketch ?? slides[0]?.photo.src}
                alt=""
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 28vw, 70vw"
                className="object-cover"
              />
            </div>
            {/* One photo per project; the first is the hero render. Sized for
              the full-screen state they grow into. */}
            <div
              data-intro
              data-photo
              className="absolute inset-0 overflow-clip"
            >
              {slides.map((project, i) => (
                <Image
                  key={project.key}
                  data-project-photo={i}
                  data-sanity={project.photo.edit}
                  src={project.photo.src}
                  alt={i === active ? project.photo.alt : ""}
                  fill
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : "auto"}
                  sizes="100vw"
                  className={`object-cover ${i === 0 ? "" : "invisible"}`}
                />
              ))}
            </div>
          </div>
          {/* The "pen": a dashed line that leads the drawing, overshooting like a crop mark */}
          <span
            data-intro
            data-pen
            aria-hidden
            className="guide-h absolute -inset-x-[var(--frame-overshoot-inner)] top-0"
          />
        </div>

        {/* Content box (80vh, on the 12-column grid). The image above is a
          separate layer over columns 5–8 so it can grow to full screen.
          1–4: headline (in the fixed header below; may overflow onto the
          image) · 9–12: subtext + CTA. */}
        <div className="hero-content container-page grid-12 absolute inset-x-0">
          <div className="col-span-12 col-start-1 row-start-1 flex flex-col items-start gap-space-lg self-end text-left lg:col-span-4 lg:col-start-9">
            {/* tracking-normal: at type-lead's 0.12em the tagline runs into the image (Paper hero uses 0). */}
            <p data-intro data-side-item className="type-lead tracking-normal">
              {tagline}
            </p>
            <ActionLink data-intro data-side-item button={button} />
          </div>
        </div>

        <ProjectsOverlay slides={slides} active={active} onActivate={setActive} />

        <noscript>
          <style>{`[data-intro]{visibility:visible!important}`}</style>
        </noscript>
      </section>

      {/* Fixed header: wordmark and nav. Same box as the hero, so the
          wordmark's home is the hero layout; it shrinks into the navbar on
          scroll and both follow the page from then on. */}
      <header
        data-header
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-svh min-h-[640px] text-ink"
      >
        <MainNav data-nav itemProps={{ "data-intro": true, "data-nav-item": true }} />

        <div className="hero-content container-page grid-12 absolute inset-x-0">
          <h1
            data-intro
            data-wordmark
            aria-label="Celine Studio"
            className="type-display relative z-10 col-span-12 col-start-1 row-start-1 self-start whitespace-pre uppercase lg:col-span-4"
          >
            {WORDMARK.map((word) => (
              <span
                key={word}
                aria-hidden
                data-wordmark-line
                className="block h-[1lh]"
              >
                {word}
              </span>
            ))}
          </h1>
        </div>
      </header>
    </div>
  );
}
