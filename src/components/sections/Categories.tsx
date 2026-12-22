"use client";

import PageGuides from "@/components/elements/PageGuides";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link } from "@/i18n/navigation";
import Carousel from "@/components/elements/Carousel";
import SketchImage, { type SketchImageData } from "@/components/elements/SketchImage";
import { TextLink } from "@/components/elements/links";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "@/components/elements/icons";
import { useTranslations } from "next-intl";
import { isCompact, prefersReducedMotion } from "@/components/motion/compact";
import { openAtMiddle } from "@/components/motion/openAtMiddle";
import type { Href } from "@/i18n/links";

export type CategoryProject = {
  key: string;
  title: string;
  /** Its case study, or the category page while it has none. */
  href: Href;
  /** Project cover, ~3:2, with its line drawing when there is one. */
  image: SketchImageData | null;
};

export type Category = {
  slug: string;
  name: string;
  allHref: Href;
  projects: CategoryProject[];
};

gsap.registerPlugin(ScrollTrigger, useGSAP);

function ProjectCard({ project }: { project: CategoryProject }) {
  return (
    <Link data-card data-carousel-item href={project.href} className="group invisible block desktop:col-span-3 compact:carousel-item">
      <div data-card-media className="relative aspect-[304/210] overflow-clip bg-surface-alt">
        {/* Wipes into its sketch on hover, when it has one */}
        {project.image && <SketchImage image={project.image} sizes="(min-width: 1024px) 520px, (min-width: 640px) 44vw, 78vw" />}
      </div>
      <div data-card-caption className="mt-[var(--card-caption-gap)] flex items-start justify-between gap-space-md">
        <span className="type-label-caption">{project.title}</span>
        <ArrowUpRight />
      </div>
    </Link>
  );
}

/** An opened row's photos wipe in one after another, then their names fade up. */
function revealCards(slot: Element, instant: boolean) {
  const s = gsap.utils.selector(slot);
  const cards = s("[data-card]");
  if (!cards.length) return;
  // A fade-out still running would hide the cards again after they open
  gsap.killTweensOf(cards);
  gsap.set(cards, { autoAlpha: 1 });
  gsap.fromTo(
    s("[data-card-media]"),
    { clipPath: "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: instant ? 0 : 0.8, stagger: 0.08, delay: instant ? 0 : 0.25, ease: "power3.inOut", overwrite: true },
  );
  gsap.fromTo(
    s("[data-card-caption]"),
    { autoAlpha: 0, y: 8 },
    { autoAlpha: 1, y: 0, duration: instant ? 0 : 0.5, stagger: 0.08, delay: instant ? 0 : 0.6, ease: "power2.out", overwrite: true },
  );
}

/**
 * Residential / HORECA. Both rows start closed. On desktop, hovering (or
 * focusing) a row opens its projects directly above it; one row is open at a
 * time, and leaving the section closes it. The page scrolls along with the
 * opening, so the row stays under the cursor and the content above it moves
 * up; near the top of the screen the row moves down instead, just enough to
 * show its projects. Only a pointer that really moves opens a row: the page
 * scrolling past under a still cursor doesn't. Hovering a project wipes its
 * photo into its sketch, when it has one.
 * On phones and tablets a row opens by itself when it reaches the middle of
 * the screen, with its projects under the name in a carousel, and stays open.
 */
export default function Categories({ categories: CATEGORIES }: { categories: Category[] }) {
  const t = useTranslations("Home");
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const firstRun = useRef(true);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const opened = useRef<number | null>(null);
  const leftUpwards = useRef(false);
  const motion = useRef<gsap.core.Timeline | null>(null);

  // Scrolling and the rows' own movement also fire pointer events under a still
  // cursor, so a row only opens once the cursor's screen position has changed
  const pointerMoved = (e: PointerEvent) => {
    const last = pointer.current;
    pointer.current = { x: e.screenX, y: e.screenY };
    return e.pointerType === "mouse" && !!last && (last.x !== e.screenX || last.y !== e.screenY);
  };

  useEffect(
    () => () => {
      motion.current?.kill();
      document.documentElement.style.overflowAnchor = "";
    },
    [],
  );

  // Section lines draw on as it scrolls in
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({
          scrollTrigger: { trigger: root.current, start: "top 85%", toggleActions: "play none none reverse" },
        })
        .fromTo(q("[data-cat-line]"), { scaleX: 0 }, { scaleX: 1, duration: 1.2, stagger: 0.15, ease: "power3.inOut" })
        .fromTo(
          q("[data-cat-title]"),
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" },
          0.2,
        )
        .fromTo(q("[data-cat-all]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, stagger: 0.12 }, 0.6);
    },
    { scope: root },
  );

  // Phones and tablets: each row opens as it reaches the middle of the screen
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const heads = q("[data-cat-row]") as HTMLElement[];
      const slots = q("[data-slot]") as HTMLElement[];
      return openAtMiddle(heads.map((head, i) => ({ head, panel: slots[i] })), revealCards);
    },
    { scope: root },
  );

  // Desktop: open the active slot, close the other
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      if (firstRun.current) {
        firstRun.current = false;
        return; // everything starts closed
      }
      if (isCompact()) return;
      const instant = prefersReducedMotion();
      const slots = q("[data-slot]") as HTMLElement[];
      const page = document.documentElement;

      // The row to hold still: the one opening, or the one that was open
      const held = active ?? opened.current ?? 0;
      opened.current = active;
      const above = slots.slice(0, held + 1);
      const sum = () => above.reduce((total, el) => total + el.offsetHeight, 0);
      const from = sum();
      // Leaving upwards, what is above the projects stays put instead
      const hold = active === null && leftUpwards.current ? 0 : 1;
      // Near the top of the screen the row moves down by what its projects lack above it
      const lack = active === null ? 0 : Math.max(0, slots[active].scrollHeight - slots[active].getBoundingClientRect().bottom);
      const shift = { down: 0 };
      leftUpwards.current = false;

      let scrolled = 0;
      motion.current?.kill();
      page.style.overflowAnchor = "none"; // the browser's own correction would double this one
      const tl = gsap.timeline({
        defaults: { duration: instant ? 0 : 0.8, ease: "power3.inOut" },
        onUpdate: () => {
          const target = Math.round((sum() - from) * hold - shift.down);
          if (target === scrolled) return;
          window.scrollBy({ top: target - scrolled, behavior: "instant" });
          scrolled = target;
        },
        onComplete: () => {
          page.style.overflowAnchor = "";
          // The page's height changed: re-measure the sections below, once scrolling stops
          ScrollTrigger.refresh(true);
        },
      });
      motion.current = tl;
      tl.to(shift, { down: lack }, 0);

      slots.forEach((slot, i) => {
        const cards = slot.querySelectorAll("[data-card]");
        const open = i === active;
        tl.to(slot, { height: open ? "auto" : 0 }, 0);
        if (!cards.length) return;
        if (open) revealCards(slot, instant);
        else {
          gsap.killTweensOf(cards);
          gsap.to(cards, { autoAlpha: 0, duration: instant ? 0 : 0.4 });
        }
      });
      if (instant) tl.progress(1); // before the next paint
    },
    { dependencies: [active], scope: root },
  );

  return (
    <section
      ref={root}
      id="projects"
      aria-label={t("projectsByCategory")}
      onPointerEnter={pointerMoved}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        leftUpwards.current = e.clientY <= e.currentTarget.getBoundingClientRect().top;
        setActive(null);
      }}
      className="relative bg-surface pt-[var(--section-border-offset)] pb-[calc(var(--spacing-space-5xl)+var(--spacing-space-xs))]"
    >
      {/* Page guides + section top border */}
      <PageGuides border={{ "data-cat-line": true }} />

      {CATEGORIES.map((category, i) => (
        <div key={category.slug} className="flex flex-col">
          {/* Category row */}
          <div
            id={category.slug}
            data-cat-row
            onPointerMove={(e) => {
              if (pointerMoved(e) && !isCompact()) setActive(i);
            }}
            onClick={(e) => {
              if (!isCompact() && !(e.target as HTMLElement).closest("a")) setActive(i);
            }}
            onFocus={(e) => {
              if (!isCompact() && e.target.matches(":focus-visible")) setActive(i);
            }}
            className="relative"
          >
            <div className="container-page flex flex-wrap items-baseline justify-between gap-x-space-lg gap-y-space-md pt-[calc(var(--spacing-space-3xl)+var(--spacing-space-xs))] pb-[var(--section-border-offset)]">
              <h2 data-cat-title className="type-display-tight">
                {category.name}
              </h2>
              <TextLink data-cat-all href={category.allHref}>{t("seeAll", { category: category.name })}</TextLink>
            </div>
            <span aria-hidden data-cat-line className="guide-h pointer-events-none absolute inset-x-0 bottom-0 origin-left" />
          </div>

          {/* This category's projects: above the row on desktop, open while it is hovered; under it on phones and tablets */}
          <div data-slot={i} className="h-0 overflow-hidden compact:invisible desktop:order-first">
            <div className="container-page pt-space-xl desktop:pb-space-md">
              <Carousel label={category.name} className="desktop:grid-12 desktop:gap-y-space-xl">
                {category.projects.map((project) => (
                  <ProjectCard key={project.key} project={project} />
                ))}
              </Carousel>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
