"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import type { SectionButton, StudioContent } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";
import CardsOverHeadline, { CARD_ITEM, HeadlineCardImage } from "./CardsOverHeadline";

export type TeamMember = NonNullable<NonNullable<StudioContent["team"]>["items"]>[number];

/* Space between the two columns, which sit centred as a pair. The crop marks
   between them stop halfway, so they never run over the other portrait. */
const GAP = "43px";

/**
 * The team, in the layout of the home page's Testimonials
 * (CardsOverHeadline), with the two columns set close together. The
 * portraits draw themselves in through PageMotion ([data-frame]). Without a
 * portrait, the initial stands in.
 */
export default function TeamOverHeadline({
  id,
  title,
  text,
  button,
  members,
  children,
}: {
  id: string;
  title: string;
  text?: string | null;
  button?: SectionButton | null;
  members: TeamMember[];
  /** Rendered first inside the section, e.g. a SectionBorder. */
  children?: ReactNode;
}) {
  return (
    <CardsOverHeadline
      id={id}
      title={title}
      text={text}
      button={button}
      stagger={members.length > 1}
      gap={GAP}
      listClassName="grid grid-cols-1 lg:grid-cols-[repeat(2,minmax(0,440px))] lg:justify-center lg:gap-x-[var(--t-gap)]"
      before={children}
    >
      {members.map((person, i) => (
        <li
          key={person._id}
          data-frame
          className={`${CARD_ITEM} lg:w-full ${
            i % 2 === 1 ? "lg:relative lg:top-[var(--t-stagger)] lg:[--side-l:calc(var(--t-gap)/2)]" : "lg:[--side-r:calc(var(--t-gap)/2)]"
          }`}
        >
          <HeadlineCardImage index={i} className="flex items-center justify-center">
            {person.portrait?.src ? (
              <Image
                src={person.portrait.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 440px, 90vw"
                className="object-cover"
                data-sanity={person.portrait.edit}
                style={{ objectPosition: objectPosition(person.portrait) }}
              />
            ) : (
              <span aria-hidden className="type-display leading-none text-ink">{person.name.charAt(0)}</span>
            )}
          </HeadlineCardImage>

          {/* Cream backing so the text reads cleanly over the headline */}
          <div data-frame-text className="flex flex-col gap-space-md bg-surface pt-[20px] pb-space-xs">
            <div className="flex flex-col gap-space-2xs">
              <h3 className="type-lead">{person.name}</h3>
              <p className="type-label text-ink-muted">{person.role}</p>
            </div>
            <p className="type-body">{person.bio}</p>
          </div>
        </li>
      ))}
    </CardsOverHeadline>
  );
}
