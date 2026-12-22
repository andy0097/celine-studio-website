import Image from "next/image";
import { useTranslations } from "next-intl";
import NumberedList from "@/components/elements/NumberedList";
import { Caption } from "@/components/elements/labels";

type Step = {
  _key: string;
  title: string;
  text: string | null;
  /** What the client gets at the end of the stage. */
  receive: string[] | null;
  /** Decorative, so it has no alt text. `position` is its focus point. */
  image?: { src: string; position?: string } | null;
};

/** The stages of the process: a large number, the stage with its image and text, and what the client receives. */
export default function ProcessSteps({ steps }: { steps: Step[] }) {
  const t = useTranslations("Process");
  return (
    <section aria-label={t("stages")} className="container-page pb-space-5xl">
      <ol className="border-b border-dashed border-ink/20">
        {steps.map((step, i) => (
          <li key={step._key} className="relative grid-12 items-start gap-y-space-lg py-space-2xl">
            <span
              aria-hidden
              data-line-x
              className={`absolute inset-x-0 top-0 h-[var(--stroke-hairline)] origin-left border-t border-dashed ${i === 0 ? "border-ink/50" : "border-ink/20"}`}
            />
            <span data-lines aria-hidden className="type-display col-span-12 leading-[0.79] sm:col-span-3">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div data-stagger className="col-span-12 flex flex-col gap-space-md sm:col-span-9 lg:col-span-5">
              <h2 className="type-lead">
                <span className="sr-only">{t("stage", { number: i + 1 })}</span>
                {step.title}
              </h2>
              {step.image && (
                <figure className="flex flex-col gap-[var(--caption-gap)]">
                  <div data-wipe className="relative aspect-[3/2] w-full overflow-clip">
                    <Image src={step.image.src} alt="" fill sizes="(min-width: 1024px) 40vw, (min-width: 640px) 75vw, 100vw" className="object-cover" style={{ objectPosition: step.image.position }} />
                  </div>
                  <Caption number={i + 1} />
                </figure>
              )}
              <p className="type-link-list text-ink-muted">{step.text}</p>
            </div>
            <div className="col-span-12 flex flex-col gap-space-sm sm:col-span-9 sm:col-start-4 lg:col-span-4 lg:col-start-9 lg:pl-space-2xl">
              <h3 data-fade className="type-link-list">{t("youReceive")}</h3>
              <NumberedList items={step.receive ?? []} rowPadding="py-space-sm" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
