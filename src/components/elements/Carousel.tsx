"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { prefersReducedMotion } from "@/components/motion/compact";

/** How far a mouse moves before a press becomes a drag instead of a click. */
const DRAG_THRESHOLD_PX = 5;
/** How far ahead a drag's speed carries it when the mouse lets go. */
const THROW_MS = 160;

/**
 * Photos side by side that can be dragged, with a horizontal scroll bar under
 * them: a dotted line with a solid part as wide as what is on screen. Only on
 * phones, tablets and narrow windows (`compact` in globals.css), where it runs
 * to the edges of the screen; on desktop it is the plain grid `className`
 * describes (desktop: classes). Fingers scroll it natively, a mouse drags it,
 * and the bar itself can be dragged too. The bar is left out when everything
 * fits. Place it at the content width and give each item the class
 * `compact:carousel-item` (its size, in globals.css) and `data-carousel-item`.
 */
export default function Carousel({
  label,
  className = "",
  children,
}: {
  /** What it shows, for screen readers. */
  label: string;
  /** Layout on desktop, e.g. "desktop:grid desktop:grid-cols-3". */
  className?: string;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; left: number; scale: number; moved: boolean; lastX: number; lastT: number; speed: number } | null>(null);
  const dragged = useRef(false);
  const settling = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [scrolls, setScrolls] = useState(false);

  // Keep the bar in step with the photos
  useEffect(() => {
    const el = track.current!;
    const update = () => {
      const { clientWidth, scrollWidth, scrollLeft } = el;
      const overflows = scrollWidth > clientWidth + 1 && getComputedStyle(el).overflowX === "auto";
      setScrolls(overflows);
      if (!overflows || !thumb.current) return;
      thumb.current.style.width = `${(clientWidth / scrollWidth) * 100}%`;
      thumb.current.style.left = `${(Math.min(Math.max(scrollLeft, 0), scrollWidth - clientWidth) / scrollWidth) * 100}%`;
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
      clearTimeout(settling.current);
    };
  }, []);

  // Photos off to the side only load once they slide in; fetch them a little before the carousel arrives
  useEffect(() => {
    if (!scrolls) return;
    const el = track.current!;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        el.querySelectorAll<HTMLImageElement>("img[loading=lazy]").forEach((img) => {
          if (!img.closest("[aria-hidden=true]")) img.loading = "eager"; // not the drawings under them
        });
      },
      { rootMargin: "50% 0px" },
    );
    near.observe(el);
    return () => near.disconnect();
  }, [scrolls]);

  /** `scale`: how far the photos move for each pixel of the pointer. */
  const start = (e: PointerEvent, scale: number) => {
    const el = track.current!;
    clearTimeout(settling.current);
    el.scrollTo({ left: el.scrollLeft, behavior: "instant" }); // stop a slide still running
    drag.current = { x: e.clientX, left: el.scrollLeft, scale, moved: false, lastX: e.clientX, lastT: e.timeStamp, speed: 0 };
  };

  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const el = track.current!;
    if (!d.moved) {
      if (Math.abs(e.clientX - d.x) < DRAG_THRESHOLD_PX) return;
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      el.style.scrollSnapType = "none";
    }
    d.speed = (e.clientX - d.lastX) / Math.max(1, e.timeStamp - d.lastT);
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    el.scrollLeft = d.left + (e.clientX - d.x) * d.scale;
  };

  /** Let go: slide on to the nearest photo, then hand back to the browser's own snapping. */
  const end = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    const el = track.current!;
    dragged.current = e.type === "pointerup" && e.currentTarget === el;
    setTimeout(() => (dragged.current = false)); // the click, if any, comes first
    const still = e.timeStamp - d.lastT > 80;
    const goal = el.scrollLeft + (still ? 0 : d.speed * THROW_MS * d.scale);
    const inset = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const origin = el.getBoundingClientRect().left + inset - el.scrollLeft;
    const max = el.scrollWidth - el.clientWidth;
    const stops = [...el.querySelectorAll("[data-carousel-item]")]
      .filter((item) => item.getClientRects().length)
      .map((item) => Math.min(max, item.getBoundingClientRect().left - origin));
    const left = [...stops, max].reduce((best, stop) => (Math.abs(stop - goal) < Math.abs(best - goal) ? stop : best));
    el.scrollTo({ left, behavior: prefersReducedMotion() ? "instant" : "smooth" });
    settling.current = setTimeout(() => (el.style.scrollSnapType = ""), 700);
  };

  return (
    <div className="min-w-0">
      <div
        ref={track}
        role="group"
        aria-label={label}
        tabIndex={scrolls ? 0 : undefined}
        onPointerDown={(e) => {
          if (scrolls && e.pointerType === "mouse" && e.button === 0) start(e, -1);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDragStart={(e) => {
          if (scrolls) e.preventDefault(); // the browser would pick the photo or link up instead
        }}
        onClickCapture={(e: MouseEvent) => {
          if (!dragged.current) return;
          e.preventDefault();
          e.stopPropagation();
        }}
        className={`compact:-mx-[var(--page-margin)] compact:flex compact:snap-x compact:snap-mandatory compact:scroll-px-[var(--page-margin)] compact:items-start compact:gap-space-md compact:overflow-x-auto compact:overflow-y-hidden compact:overscroll-x-contain compact:px-[var(--page-margin)] compact:[scrollbar-width:none] compact:[&::-webkit-scrollbar]:hidden ${scrolls ? "cursor-grab select-none active:cursor-grabbing" : ""} ${className}`}
      >
        {children}
      </div>

      {/* The scroll bar: thin, with a taller area to take hold of */}
      <div
        ref={bar}
        aria-hidden
        hidden={!scrolls}
        onPointerDown={(e) => {
          const el = track.current!;
          const box = bar.current!.getBoundingClientRect();
          const held = thumb.current!.getBoundingClientRect();
          const scale = el.scrollWidth / box.width;
          // Beside the solid part: bring it under the pointer first
          if (e.clientX < held.left || e.clientX > held.right) {
            el.style.scrollSnapType = "none";
            el.scrollLeft = (e.clientX - box.left - held.width / 2) * scale;
          }
          start(e, scale);
          drag.current!.moved = true;
          el.style.scrollSnapType = "none";
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="relative h-space-2xl cursor-grab touch-pan-y active:cursor-grabbing desktop:hidden"
      >
        <span className="guide-h absolute inset-x-0 top-1/2 -translate-y-1/2 [--guide-color:var(--color-ink-subtle)]" />
        <span ref={thumb} className="absolute top-1/2 h-[calc(3*var(--stroke-hairline))] -translate-y-1/2 bg-ink" />
      </div>
    </div>
  );
}
