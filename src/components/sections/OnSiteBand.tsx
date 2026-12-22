import PageGuides from "@/components/elements/PageGuides";
import Photo from "@/components/elements/Photo";
import { TextLink } from "@/components/elements/links";
import { ROUTES } from "@/i18n/links";
import type { Img } from "@/sanity/lib/content-types";

/** On-site consultancy over a full-width photo: a large title, a short text and the link to its page (Residential). */
export default function OnSiteBand({
  title,
  text,
  ctaLabel,
  image,
}: {
  title: string;
  text?: string | null;
  ctaLabel?: string | null;
  image?: Img | null;
}) {
  return (
    <section
      data-tone="dark"
      aria-labelledby="onsite-title"
      className="relative flex min-h-[640px] items-end overflow-clip py-space-4xl text-surface lg:h-[820px]"
    >
      <div data-parallax className="absolute inset-0">
        <Photo image={image} />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#1916189e_0%,#1916184d_55%,#19161861_100%)]" />
      <PageGuides vertical={{ "data-line-y": true }} className="pointer-events-none [--guide-color:var(--color-line-on-dark)]" />
      <div className="container-page relative grid-12 items-end gap-y-space-2xl">
        <h2 id="onsite-title" data-lines className="type-display col-span-12 lg:col-span-9 lg:leading-[0.872]">
          {title}
        </h2>
        <div data-stagger className="col-span-12 flex max-w-[320px] flex-col gap-space-lg text-on-dark lg:col-span-3 lg:col-start-10">
          <p className="type-link-list">{text}</p>
          <TextLink href={ROUTES.onSite}>{ctaLabel}</TextLink>
        </div>
      </div>
    </section>
  );
}
