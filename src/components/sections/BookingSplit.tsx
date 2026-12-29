import { useTranslations } from "next-intl";
import ConsultationForm from "@/components/elements/ConsultationForm";
import Photo from "@/components/elements/Photo";
import type { BookingOptions, Img, Side } from "@/sanity/lib/content-types";

/* The two halves line up with the content box, not the screen edge. */
const INSET = "max(var(--page-margin), calc((100vw - var(--content-max)) / 2))";

/** Opens the booking page: the title and contact details over a photo on one half, the request form on the other. */
export default function BookingSplit({
  title,
  text,
  image,
  side = "left",
  phone,
  email,
  options,
}: {
  title?: string | null;
  text?: string | null;
  image?: Img | null;
  /** Where the photo stands on wide screens. */
  side?: Side;
  phone?: string | null;
  email?: string | null;
  /** Cafés, Calendly links and hours the form offers. */
  options?: BookingOptions | null;
}) {
  const t = useTranslations("Book");
  const left = side === "left";
  const common = useTranslations("Common");
  return (
    <section aria-label={common("bookConsultation")} className="grid grid-cols-1 lg:min-h-svh lg:grid-cols-2">
      <div
        data-tone={left ? "dark-start" : undefined}
        className={`relative flex min-h-[640px] flex-col justify-end overflow-clip pt-[calc(var(--header-h)+var(--spacing-space-4xl))] pb-[72px] text-surface ${left ? "" : "lg:order-2"}`}
        style={{ paddingLeft: left ? INSET : `max(var(--spacing-space-3xl), ${INSET})`, paddingRight: left ? `max(var(--spacing-space-3xl), ${INSET})` : INSET }}
      >
        <div data-page-intro data-intro-media className="absolute inset-0">
          <Photo image={image} priority sizes="(min-width: 1024px) 50vw, 100vw" position="50% 60%" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#19161833_0%,#191618b3_100%)]" />
        </div>
        <div className="relative flex flex-col gap-space-xl">
          <h1 data-page-intro data-intro-lines className="type-heading max-w-[540px]">
            {title}
          </h1>
          <dl data-page-intro data-intro-item className="flex flex-wrap gap-x-[40px] gap-y-space-md">
            {phone && (
              <div className="flex flex-col gap-[6px]">
                <dt className="type-label text-on-dark-muted">{t("call")}</dt>
                <dd>
                  <a href={`tel:${phone.replace(/\s/g, "")}`} className="type-link-list">{phone}</a>
                </dd>
              </div>
            )}
            {email && (
              <div className="flex flex-col gap-[6px]">
                <dt className="type-label text-on-dark-muted">{t("write")}</dt>
                <dd>
                  <a href={`mailto:${email}`} className="type-link-list">{email}</a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div
        className={`flex flex-col gap-space-xl py-[72px] lg:pt-[calc(var(--header-h)+var(--spacing-space-4xl)+var(--spacing-space-xl))] ${left ? "pl-[var(--page-margin)] lg:pl-[72px]" : "pr-[var(--page-margin)] lg:pr-[72px]"}`}
        style={left ? { paddingRight: INSET } : { paddingLeft: INSET }}
      >
        {text && (
          <p data-page-intro data-intro-item className="type-link-list max-w-[420px]">
            {text}
          </p>
        )}
        <ConsultationForm email={email ?? ""} options={options} />
      </div>
    </section>
  );
}
