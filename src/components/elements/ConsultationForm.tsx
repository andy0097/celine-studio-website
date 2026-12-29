"use client";

import { useEffect, useEffectEvent, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import Button from "@/components/elements/Button";
import Field, { fieldInput as input } from "@/components/elements/Field";
import { Link } from "@/i18n/navigation";
import { FORM_PROJECT_TYPES, MEETINGS, type Meeting, type ProjectType, type Step } from "@/lib/leads/lead";
import type { BookingOptions } from "@/sanity/lib/content-types";
import { finishBooking, saveAnswers, startBooking } from "@/app/[locale]/(site)/book-a-consultation/actions";

const DEFAULT_HOURS = ["10:00", "12:00", "14:00", "16:00"];
const WORKING_DAYS_OFFERED = 10;
const CALENDLY = "https://calendly.com";

/** The next working days, from tomorrow, as "2027-01-05". Only called after the person has answered, never while rendering on the server. */
function workingDays(count: number) {
  const days: string[] = [];
  const day = new Date();
  while (days.length < count) {
    day.setDate(day.getDate() + 1);
    if (day.getDay() === 0 || day.getDay() === 6) continue;
    days.push(`${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`);
  }
  return days;
}

const asDate = (day: string) => new Date(`${day}T12:00:00`);

/**
 * Booking a consultation, one question at a time: name, email, project,
 * online or in person, which café (in person), then a day and hour, or the
 * studio's Calendly when the booking page has a link for that kind of
 * meeting. The first name comes back in the questions that follow.
 *
 * The lead is saved as soon as there is a name and an email, and each answer
 * after it (see the book-a-consultation actions), so the admin sees requests
 * that were started and never finished. `email` is the studio's address,
 * offered when sending fails.
 */
export default function ConsultationForm({ email: studioEmail, options }: { email: string; options?: BookingOptions | null }) {
  const t = useTranslations("Form");
  const locale = useLocale();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const [step, setStep] = useState<Step>("name");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState<ProjectType | null>(null);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [hour, setHour] = useState<string | null>(null);
  const [about, setAbout] = useState("");
  const [leadId, setLeadId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [booked, setBooked] = useState<"asked" | "calendly" | null>(null);
  const trap = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const answered = useRef(false);

  const places = options?.places?.filter((p) => p.name) ?? [];
  const hours = options?.hours?.length ? options.hours : DEFAULT_HOURS;
  const calendar = (meeting === "online" ? options?.onlineCalendar : meeting === "inPerson" ? options?.inPersonCalendar : null) || null;
  const firstName = name.trim().split(/\s+/)[0] ?? "";
  const slot = day && hour ? `${day}T${hour}` : null;

  const steps: Step[] = [
    "name",
    "contact",
    "project",
    "meeting",
    ...(meeting !== "online" && places.length ? (["place"] as const) : []),
    "time",
    ...(calendar ? [] : (["confirm"] as const)),
  ];
  const index = steps.indexOf(step);
  const contact = () => ({ name, email, phone, sourcePage: pathname, trap: trap.current?.value });
  const answers = () => ({ projectType, meeting, place: meeting === "inPerson" ? place : null, slot, about });

  // A new question takes the focus, once the person has started (not when the page opens)
  useEffect(() => {
    if (!answered.current) return;
    const target = body.current?.querySelector<HTMLElement>("input:not([type=hidden]), textarea, [data-question]");
    target?.focus({ preventScroll: true });
    body.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);

  /** To the question after this one, saving what was answered so far. */
  const goTo = (next: Step, extra: Record<string, unknown> = {}) => {
    answered.current = true;
    setProblem(null);
    setStep(next);
    if (leadId) void saveAnswers(leadId, { ...answers(), ...extra }, next);
  };
  const back = () => {
    setProblem(null);
    setStep(steps[Math.max(0, index - 1)]);
  };

  const finish = (extra: { calendly?: true } = {}) =>
    startTransition(async () => {
      const res = await finishBooking(leadId, contact(), { ...answers(), ...extra });
      if (res.status === "sent") {
        setBooked(extra.calendly ? "calendly" : "asked");
        setStep("done");
      } else setProblem(t("error", { email: studioEmail }));
    });

  // Calendly tells the page when a meeting was booked inside it
  const onCalendly = useEffectEvent((event: MessageEvent) => {
    if (event.origin !== CALENDLY) return;
    if ((event.data as { event?: string } | null)?.event === "calendly.event_scheduled") finish({ calendly: true });
  });
  useEffect(() => {
    if (step !== "time" || !calendar) return;
    const listen = (event: MessageEvent) => onCalendly(event);
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [step, calendar]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    if (step === "name") {
      if (!name.trim()) return setProblem(t("nameMissing"));
      return goTo("contact");
    }
    if (step === "contact") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setProblem(t("emailInvalid"));
      return startTransition(async () => {
        const res = await startBooking(contact());
        if (res.invalid) return setProblem(t("emailInvalid"));
        setLeadId(res.id);
        answered.current = true;
        setProblem(null);
        setStep("project");
      });
    }
    if (step === "time") {
      if (!slot) return setProblem(t("timeMissing"));
      return goTo("confirm");
    }
    if (step === "confirm") finish();
  };

  /** A choice moves on by itself, after a moment to see it chosen. */
  const choose = (apply: () => void, next: Step, extra: Record<string, unknown>) => {
    apply();
    window.setTimeout(() => goTo(next, extra), 280);
  };

  if (step === "done") {
    return (
      <div role="status" data-step-in className="flex max-w-[524px] flex-col gap-space-lg border-t border-dashed border-ink/50 pt-space-xl">
        <p className="type-lead">{t("thanks", { name: firstName })}</p>
        <p className="type-body">{t(booked === "calendly" ? "thanksBooked" : "thanksAsked")}</p>
      </div>
    );
  }

  const dateLabel = (d: string, long = false) =>
    asDate(d).toLocaleDateString(locale === "ro" ? "ro-RO" : "en-GB", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" });

  return (
    <form onSubmit={submit} noValidate className="flex max-w-[524px] flex-col gap-space-xl">
      {/* Spam trap: hidden from people, bots fill it in. Named so browser autofill never recognises it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="book-hp">Leave this empty</label>
        <input ref={trap} id="book-hp" name="hp_leave_empty" type="text" tabIndex={-1} autoComplete="new-password" data-1p-ignore data-lpignore="true" />
      </div>

      <Progress current={index + 1} total={steps.length} label={t("progress", { current: index + 1, total: steps.length })}>
        {index > 0 && (
          <button type="button" onClick={back} className="type-label text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline">
            ← {t("back")}
          </button>
        )}
      </Progress>

      <div key={step} ref={body} data-step-in className="flex flex-col gap-space-xl">
        {step === "name" && (
          <Question title={t("nameQuestion")}>
            <Field label={t("name")} id="book-name">
              <input id="book-name" name="name" required autoComplete="name" placeholder={t("namePlaceholder")} value={name} onChange={(e) => setName(e.target.value)} className={input} />
            </Field>
          </Question>
        )}

        {step === "contact" && (
          <Question title={t("contactQuestion", { name: firstName })}>
            <Field label={t("email")} id="book-email">
              <input id="book-email" name="email" type="email" required autoComplete="email" placeholder={t("emailPlaceholder")} value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
            </Field>
            <Field label={t("phone")} id="book-phone">
              <input id="book-phone" name="phone" type="tel" autoComplete="tel" placeholder="+40" value={phone} onChange={(e) => setPhone(e.target.value)} className={input} />
            </Field>
            {/* GDPR: what happens to the details, before they are saved. No consent box: the legal basis is answering the request. */}
            <p className="type-label-caption normal-case tracking-[0.04em] text-ink-muted">
              {t("privacyNote")}{" "}
              <Link href="/privacy" className="underline underline-offset-4">
                {t("privacyLink")}
              </Link>
            </p>
          </Question>
        )}

        {step === "project" && (
          <Question title={t("projectQuestion", { name: firstName })}>
            <Choices
              items={FORM_PROJECT_TYPES.map((value) => ({ value, label: t(`types.${value}`), hint: t(`typeHints.${value}`) }))}
              chosen={projectType}
              onChoose={(value) => choose(() => setProjectType(value), "meeting", { projectType: value })}
            />
          </Question>
        )}

        {step === "meeting" && (
          <Question title={t("meetingQuestion")}>
            <Choices
              items={MEETINGS.map((value) => ({ value, label: t(`meetings.${value}`), hint: t(`meetingHints.${value}`) }))}
              chosen={meeting}
              onChoose={(value) => {
                const next: Step = value === "inPerson" && places.length ? "place" : "time";
                choose(() => setMeeting(value), next, { meeting: value, place: value === "online" ? null : place });
              }}
            />
          </Question>
        )}

        {step === "place" && (
          <Question title={t("placeQuestion", { name: firstName })} text={t("placeText")}>
            <Choices
              items={places.map((p) => ({ value: [p.name, p.address].filter(Boolean).join(", "), label: p.name, hint: p.address }))}
              chosen={place}
              onChoose={(value) => choose(() => setPlace(value), "time", { place: value })}
            />
          </Question>
        )}

        {step === "time" && calendar && <CalendlyStep url={calendar} name={name} email={email} text={t("calendarText")} loading={t("calendarLoading")} title={t("timeQuestion")} />}

        {step === "time" && !calendar && (
          <Question title={t("timeQuestion")} text={t("timeText")}>
            <Chips legend={t("day")} items={workingDays(WORKING_DAYS_OFFERED).map((d) => ({ value: d, label: dateLabel(d) }))} chosen={day} onChoose={setDay} />
            <Chips legend={t("hour")} items={hours.map((h) => ({ value: h, label: h }))} chosen={hour} onChoose={setHour} />
          </Question>
        )}

        {step === "confirm" && (
          <Question title={t("confirmQuestion", { name: firstName })}>
            <dl className="flex flex-col gap-space-sm border-y border-dashed border-ink/50 py-space-md">
              <Summary term={t("summaryMeeting")}>
                {meeting && t(`meetings.${meeting}`)}
                {meeting === "inPerson" && place && `, ${place}`}
              </Summary>
              {day && hour && (
                <Summary term={t("summaryWhen")}>
                  {dateLabel(day, true)}, {hour}
                </Summary>
              )}
            </dl>
            <Field label={t("about")} id="book-about">
              <textarea id="book-about" name="about" rows={3} placeholder={t("aboutPlaceholder")} value={about} onChange={(e) => setAbout(e.target.value)} className={`${input} resize-none`} />
            </Field>
          </Question>
        )}
      </div>

      {problem && (
        <p role="alert" className="type-body text-ink">
          {problem}
        </p>
      )}

      {["name", "contact", "confirm"].includes(step) || (step === "time" && !calendar) ? (
        <div className="flex flex-col gap-space-sm">
          <Button type="submit" arrow disabled={pending} aria-busy={pending} className="flex w-full items-center justify-between disabled:opacity-60">
            {step === "confirm" ? (pending ? t("sending") : t("submit")) : t("next")}
          </Button>
          {step !== "confirm" && <p className="type-label text-ink-subtle max-sm:hidden">{t("enterHint")} ↵</p>}
        </div>
      ) : null}
    </form>
  );
}

/** How far along: a line that fills, the count, and the way back. */
function Progress({ current, total, label, children }: { current: number; total: number; label: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-sm">
      <div className="flex items-center justify-between gap-space-md">
        <span className="type-label text-ink-muted">{label}</span>
        {children}
      </div>
      <div className="relative h-px bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-label={label}>
        <div className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-700 ease-out" style={{ width: `${(current / total) * 100}%` }} />
      </div>
    </div>
  );
}

function Question({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-space-xl">
      <legend data-question tabIndex={-1} className="type-lead float-left w-full outline-none">
        {title}
      </legend>
      {text && <p className="type-link-list -mt-space-md text-ink-muted">{text}</p>}
      {children}
    </fieldset>
  );
}

/** Big options, one per row, with a key letter like A or B; choosing one moves on. */
function Choices<T extends string>({
  items,
  chosen,
  onChoose,
}: {
  items: { value: T; label: string; hint?: string | null }[];
  chosen: T | null;
  onChoose: (value: T) => void;
}) {
  // Pressing A, B, C… chooses, as long as the person isn't typing somewhere
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey || (event.target as HTMLElement)?.closest("input, textarea")) return;
    const item = items[event.key.toUpperCase().charCodeAt(0) - 65];
    if (event.key.length === 1 && item) onChoose(item.value);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  return (
    <div className="flex flex-col gap-space-xs">
      {items.map((item, i) => {
        const on = item.value === chosen;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChoose(item.value)}
            className={`flex w-full items-center gap-space-md border border-ink px-space-md py-space-md text-left transition-colors duration-300 focus-visible:outline focus-visible:outline-offset-2 ${
              on ? "bg-ink text-surface" : "hover:bg-ink/5"
            }`}
          >
            <span aria-hidden className={`type-label flex size-space-lg shrink-0 items-center justify-center border ${on ? "border-on-dark" : "border-ink/40"}`}>
              {String.fromCharCode(65 + i)}
            </span>
            <span className="flex flex-col gap-space-2xs">
              <span className="type-link">{item.label}</span>
              {item.hint && <span className={`type-label ${on ? "text-on-dark" : "text-ink-muted"}`}>{item.hint}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Small single-choice tags in a row, for the day and the hour. */
function Chips({ legend, items, chosen, onChoose }: { legend: string; items: { value: string; label: string }[]; chosen: string | null; onChoose: (value: string) => void }) {
  return (
    <div role="radiogroup" aria-label={legend} className="flex flex-col gap-space-sm">
      <span className="type-label text-ink-muted">{legend}</span>
      <div className="flex flex-wrap gap-space-xs">
        {items.map((item) => {
          const on = item.value === chosen;
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChoose(item.value)}
              className={`type-label border border-ink px-space-md py-[10px] transition-colors duration-300 focus-visible:outline focus-visible:outline-offset-2 ${on ? "bg-ink text-surface" : "hover:bg-ink/5"}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Summary({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex gap-space-md">
      <dt className="type-label w-[96px] shrink-0 pt-[2px] text-ink-muted">{term}</dt>
      <dd className="type-link-list">{children}</dd>
    </div>
  );
}

/** The studio's Calendly, with the name and email filled in. The form finishes when Calendly says the meeting is booked. */
function CalendlyStep({ url, name, email, title, text, loading }: { url: string; name: string; email: string; title: string; text: string; loading: string }) {
  // Shown only after earlier answers, so always in the browser
  const params = new URLSearchParams({ embed_type: "Inline", embed_domain: window.location.hostname, hide_gdpr_banner: "1", name, email });
  const src = `${url}?${params}`;
  return (
    <Question title={title} text={text}>
      <div className="relative -mx-space-md h-[700px] border border-line sm:mx-0">
        <p className="type-label absolute inset-0 flex items-center justify-center text-ink-subtle">{loading}</p>
        <iframe src={src} title={title} className="relative h-full w-full" />
      </div>
    </Question>
  );
}
