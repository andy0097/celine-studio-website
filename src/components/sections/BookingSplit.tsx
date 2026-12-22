import { useTranslations } from "next-intl";
import ConsultationForm from "@/components/elements/ConsultationForm";
import Photo from "@/components/elements/Photo";
import type { Img } from "@/sanity/lib/content-types";

/* The two halves line up with the content box, not the screen edge. */
const INSET = "max(var(--page-margin), calc((100vw - var(--content-max)) / 2))";

/** Opens the booking page: the title and contact details over a photo on the left, the request form on the right. */
export default function BookingSplit({
  title,
  text,
  image,
  phone,
  email,
}: {
  title?: string | null;
  text?: string | null;
  image?: Img | null;
  phone?: string | null;
  email?: string | null;
}) {
  const t = useTranslations("Book");
  const common = useTranslations("Common");
  return (
    <section aria-label={common("bookConsultation")} className="grid grid-cols-1 lg:min-h-svh lg:grid-cols-2">
      <div
        data-tone="dark-start"
        className="relative flex min-h-[640px] flex-col justify-end overflow-clip pt-[calc(var(--header-h)+var(--spacing-space-4xl))] pb-[72px] text-surface"
        style={{ paddingLeft: INSET, paddingRight: `max(var(--spacing-space-3xl), ${INSET})` }}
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
        className="flex flex-col gap-space-xl py-[72px] pl-[var(--page-margin)] lg:pt-[calc(var(--header-h)+var(--spacing-space-4xl)+var(--spacing-space-xl))] lg:pl-[72px]"
        style={{ paddingRight: INSET }}
      >
        <p data-page-intro data-intro-item className="type-link-list max-w-[420px]">
          {text}
        </p>
        <ConsultationForm email={email ?? ""} />
      </div>
    </section>
  );
}
