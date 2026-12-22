import Image from "next/image";
import type { Img } from "@/sanity/lib/content-types";
import { objectPosition } from "@/sanity/lib/image";

/**
 * Opens a case study: the project's photo over the full screen with three
 * columns of text along its bottom edge. The name is the largest, then the
 * city, then the services provided (no labels: each reads on its own).
 */
export default function ProjectHero({
  title,
  location,
  services,
  image,
}: {
  title: string;
  location?: string | null;
  services: string[];
  image: Img | null;
}) {
  return (
    <section data-tone="dark" className="relative flex min-h-svh flex-col justify-end overflow-clip bg-ink text-on-dark">
      {image?.src && (
        <div data-page-intro data-intro-media className="absolute inset-0">
          <div data-parallax className="absolute inset-0">
            <Image
              src={image.src}
              alt={image.alt ?? ""}
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: objectPosition(image) }}
            />
          </div>
          {/* Keeps the header and the text readable on light photos */}
          <div aria-hidden className="absolute inset-0 bg-overlay-photo" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ink/60 to-transparent" />
        </div>
      )}
      <div className="container-page grid-12 relative items-start gap-y-space-xl pt-[calc(var(--header-h)+var(--spacing-space-5xl))] pb-space-2xl lg:pb-space-3xl">
        <h1 data-page-intro data-intro-lines className="type-display col-span-12 text-balance lg:col-span-7 lg:text-[length:clamp(64px,9.4vw,164px)]">
          {title}
        </h1>
        {location && (
          <p data-page-intro data-intro-item className="type-link-list col-span-5 lg:col-span-2 lg:col-start-8 lg:pt-space-sm">
            {location}
          </p>
        )}
        {services.length > 0 && (
          <ul data-page-intro data-intro-item className="type-link-list col-span-7 flex flex-col gap-space-2xs lg:col-span-3 lg:col-start-10 lg:pt-space-sm">
            {services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
