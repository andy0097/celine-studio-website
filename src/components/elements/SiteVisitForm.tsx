"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import Button from "@/components/elements/Button";
import Field, { fieldInput as input } from "@/components/elements/Field";
import { Link } from "@/i18n/navigation";
import { submitSiteVisit, type VisitState } from "@/app/[locale]/(site)/on-site-consultancy/actions";

const INITIAL: VisitState = { status: "idle" };

/** Today as "YYYY-MM-DD", the earliest day the date picker offers. */
const today = () => new Date().toLocaleDateString("sv-SE");

/**
 * Site-visit request, on one screen: who is asking, where the site is, what
 * the visit should settle and the day that suits them. Underlined fields, as
 * on the booking form. Sends to the submitSiteVisit server action (saved in
 * Sanity as a "siteVisit" lead, emailed to the studio). `email` is the
 * studio's address, offered when sending fails.
 */
export default function SiteVisitForm({ email }: { email: string }) {
  const t = useTranslations("Form");
  const pathname = usePathname();
  const [state, action, pending] = useActionState(submitSiteVisit, INITIAL);
  const [firstName, setFirstName] = useState("");

  // Submitted by hand rather than <form action>, which would clear the fields when sending fails
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setFirstName(String(data.get("name") ?? "").trim().split(/\s+/)[0] ?? "");
    startTransition(() => action(data));
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="flex max-w-[524px] flex-col gap-space-lg border-t border-dashed border-ink/50 pt-space-xl">
        <p className="type-lead">{t("thanks", { name: firstName })}</p>
        <p className="type-body">{t("thanksVisit")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} data-stagger className="flex max-w-[524px] flex-col gap-space-xl">
      <input type="hidden" name="sourcePage" value={pathname} />
      {/* Spam trap: hidden from people, bots fill it in. Named so browser autofill never recognises it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="visit-hp">Leave this empty</label>
        <input id="visit-hp" name="hp_leave_empty" type="text" tabIndex={-1} autoComplete="new-password" data-1p-ignore data-lpignore="true" />
      </div>

      <Field label={t("name")} id="visit-name">
        <input id="visit-name" name="name" required autoComplete="name" placeholder={t("namePlaceholder")} className={input} />
      </Field>

      <div className="grid grid-cols-1 gap-space-xl sm:grid-cols-2 sm:gap-space-lg">
        <Field label={t("email")} id="visit-email">
          <input id="visit-email" name="email" type="email" required autoComplete="email" placeholder={t("emailPlaceholder")} className={input} />
        </Field>
        <Field label={t("visitPhone")} id="visit-phone">
          <input id="visit-phone" name="phone" type="tel" required autoComplete="tel" placeholder="+40" className={input} />
        </Field>
      </div>

      <Field label={t("address")} id="visit-address">
        <input id="visit-address" name="address" required autoComplete="street-address" placeholder={t("addressPlaceholder")} className={input} />
      </Field>

      <Field label={t("goal")} id="visit-about">
        <textarea id="visit-about" name="about" rows={3} placeholder={t("goalPlaceholder")} className={`${input} resize-none`} />
      </Field>

      {/* The phone's own date picker. Past days are ruled out when it opens: the page is prerendered, so "today" can't be fixed in the HTML. */}
      <Field label={t("date")} id="visit-date">
        <input
          id="visit-date"
          name="date"
          type="date"
          onFocus={(e) => (e.currentTarget.min = today())}
          onPointerDown={(e) => (e.currentTarget.min = today())}
          className={`${input} min-h-[1lh] appearance-none text-left [&::-webkit-date-and-time-value]:text-left`}
        />
      </Field>

      {(state.status === "error" || state.status === "invalid") && (
        <p role="alert" className="type-body text-ink">
          {t("error", { email })}
        </p>
      )}

      <Button type="submit" arrow disabled={pending} aria-busy={pending} className="flex w-full items-center justify-between disabled:opacity-60">
        {pending ? t("visitSending") : t("submitVisit")}
      </Button>

      {/* GDPR: what happens to the details, before they are sent. No consent box: the legal basis is answering the request. */}
      <p className="type-label-caption -mt-space-md text-ink-muted normal-case tracking-[0.04em]">
        {t("visitPrivacyNote")}{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          {t("privacyLink")}
        </Link>
      </p>
    </form>
  );
}
