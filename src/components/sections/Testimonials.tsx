"use client";

import gsap from "gsap";
import PageGuides from "@/components/elements/PageGuides";
import SketchImage, { type SketchImageData } from "@/components/elements/SketchImage";
import { drawInCard } from "@/components/motion/overHeadline";
import type { SectionButton } from "@/sanity/lib/content-types";
import CardsOverHeadline, { CARD_ITEM, HeadlineCardImage } from "./CardsOverHeadline";

/** A client quote on the home page (homePage.testimonials in Sanity). */
export type HomeTestimonial = {
  key: string;
  /** Who they are and what we did: "Homeowner | Residential — Living room, Oradea". */
  project: string;
  quote: string;
  client: { name: string; initials: string };
  image: SketchImageData | null;
};

/** The section's top border draws on as it arrives; each card draws itself in, then its text. */
function motion(q: gsap.utils.SelectorFunc, section: HTMLElement) {
  gsap.fromTo(
    q("[data-t-guide='h']"),
    { scaleX: 0 },
    { scaleX: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top 30%", scrub: true } },
  );
  q("[data-t-card]").forEach((card) => {
    const f = gsap.utils.selector(card);
    drawInCard(card)
      .fromTo(f("[data-t-text]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.8)
      .fromTo(f("[data-t-text] > *"), { y: 12 }, { y: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" }, 0.8);
  });
}

/**
 * "Kind words from our clients": framed photos with a quote, scrolling up
 * over the headline (CardsOverHeadline). Left cards on columns 1–5, right
 * cards on 8–12, each 30px in from the content edge (as in Custom elements).
 */
export default function Testimonials({
  title,
  text,
  button,
  items,
}: {
  title: string;
  text?: string | null;
  button?: SectionButton | null;
  items: HomeTestimonial[];
}) {
  return (
    <CardsOverHeadline
      id="testimonials"
      title={title}
      text={text}
      button={button}
      className="bg-surface"
      listClassName="grid-12"
      before={<PageGuides border={{ "data-t-guide": "h" }} />}
      motion={motion}
    >
      {items.map((t, i) => (
        <li
          key={t.key}
          className={`${CARD_ITEM} col-span-12 lg:col-span-5 lg:w-[min(440px,calc(100%-var(--frame-overshoot-outer)))] ${
            i % 2 === 1
              ? "lg:relative lg:top-[var(--t-stagger)] lg:col-start-8 lg:mr-[var(--frame-overshoot-outer)] lg:justify-self-end lg:[--side-l:var(--frame-overshoot-inner)]"
              : "lg:col-start-1 lg:ml-[var(--frame-overshoot-outer)] lg:justify-self-start lg:[--side-r:var(--frame-overshoot-inner)]"
          }`}
        >
          <figure data-t-card className="group">
            <HeadlineCardImage index={i}>
              {t.image && <SketchImage image={t.image} sizes="(min-width: 1024px) 440px, 90vw" />}
            </HeadlineCardImage>

            {/* Cream backing so the text reads cleanly as it passes over the headline */}
            <div data-t-text className="flex flex-col gap-[20px] bg-surface pt-[20px] pb-space-xs">
              <p className="type-label">{t.project}</p>
              <blockquote className="type-body">
                <p>“{t.quote}”</p>
              </blockquote>
              <figcaption className="flex items-center gap-[14px] pt-space-2xs">
                <span aria-hidden className="type-label flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-on-dark">
                  {t.client.initials}
                </span>
                <span className="type-link">{t.client.name}</span>
              </figcaption>
            </div>
          </figure>
        </li>
      ))}
    </CardsOverHeadline>
  );
}
