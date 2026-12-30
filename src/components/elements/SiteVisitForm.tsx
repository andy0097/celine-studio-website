"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { useTranslations } from "next-intl";
import Button from "@/components/elements/Button";
import Field, { fieldInput as input } from "@/components/elements/Field";
import FilePicker from "@/components/elements/FilePicker";
import { Progress, Question } from "@/components/elements/FormSteps";
import { Link } from "@/i18n/navigation";
import { fileType, leadFolder, type LeadFile } from "@/lib/leads/files";
import type { Step } from "@/lib/leads/lead";
import { saveAnswers } from "@/app/[locale]/(site)/book-a-consultation/actions";
import { finishVisit, startVisit } from "@/app/[locale]/(site)/on-site-consultancy/actions";

const STEPS = ["contact", "location", "date", "files"] as const satisfies readonly Step[];
type VisitStep = (typeof STEPS)[number] | "done";

/** Today as "YYYY-MM-DD", the earliest day the date picker offers. */
const today = () => new Date().toLocaleDateString("sv-SE");

/**
 * Site-visit request in four steps: who is asking, where the site is, the
 * day that suits them, then plans or photos and anything else to know. As on the booking form, the lead is saved after the
 * first step and each answer after it, so the admin sees requests that were
 * started and never finished. `email` is the studio's address, offered when
 * sending fails.
 */
export default function SiteVisitForm({ email: studioEmail }: { email: string }) {
  const t = useTranslations("Form");
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  const [step, setStep] = useState<VisitStep>("contact");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [about, setAbout] = useState("");
  const [date, setDate] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState<number | null>(null);
  /** Files already sent, so trying again doesn't upload them twice. */
  const uploaded = useRef(new Map<File, LeadFile>());
  const [leadId, setLeadId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const trap = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const answered = useRef(false);

  const firstName = name.trim().split(/\s+/)[0] ?? "";
  const index = STEPS.indexOf(step as (typeof STEPS)[number]);
  const contact = () => ({ name, email, phone, sourcePage: pathname, trap: trap.current?.value });
  const answers = () => ({ address, about, preferredDate: date || null });

  // A new question takes the focus, once the person has started (not when the page opens)
  useEffect(() => {
    if (!answered.current) return;
    body.current?.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
    body.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step]);

  /** Sends the chosen files to the private store, one after another. */
  const uploadFiles = async (id: string) => {
    const sent: LeadFile[] = [];
    for (const [i, file] of files.entries()) {
      let done = uploaded.current.get(file);
      if (!done) {
        setUploading(i + 1);
        const blob = await upload(leadFolder(id) + file.name.replace(/[^\w.-]+/g, "-"), file, {
          access: "private",
          contentType: fileType(file.name) ?? undefined,
          handleUploadUrl: "/api/leads/upload",
          clientPayload: id,
        });
        done = { path: blob.pathname, name: file.name, size: file.size };
        uploaded.current.set(file, done);
      }
      sent.push(done);
    }
    return sent;
  };

  const goTo = (next: VisitStep) => {
    answered.current = true;
    setProblem(null);
    setStep(next);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    if (step === "contact") {
      if (!name.trim()) return setProblem(t("nameMissing"));
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setProblem(t("emailInvalid"));
      if (!phone.trim()) return setProblem(t("phoneMissing"));
      // Already saved (the person came back to this step): don't start a second lead
      if (leadId) return goTo("location");
      return startTransition(async () => {
        const res = await startVisit(contact());
        if (res.invalid) return setProblem(t("error", { email: studioEmail }));
        setLeadId(res.id);
        goTo("location");
      });
    }
    if (step === "location") {
      if (!address.trim()) return setProblem(t("addressMissing"));
      if (leadId) void saveAnswers(leadId, answers(), "date");
      return goTo("date");
    }
    if (step === "date") {
      if (leadId) void saveAnswers(leadId, answers(), "files");
      return goTo("files");
    }
    setProblem(null);
    startTransition(async () => {
      let sent: LeadFile[] = [];
      if (files.length) {
        // Never send the request as if the files went with it
        try {
          if (!leadId) throw new Error("No saved request to attach the files to");
          sent = await uploadFiles(leadId);
        } catch (error) {
          console.error(error);
          return setProblem(t("filesFailed", { email: studioEmail }));
        } finally {
          setUploading(null);
        }
      }
      const res = await finishVisit(leadId, contact(), { ...answers(), files: sent });
      if (res.status === "sent") goTo("done");
      else setProblem(t("error", { email: studioEmail }));
    });
  };

  if (step === "done") {
    return (
      <div role="status" data-step-in className="flex flex-col gap-space-lg border-t border-dashed border-ink/50 pt-space-xl">
        <p className="type-lead">{t("thanks", { name: firstName })}</p>
        <p className="type-body">{t("thanksVisit")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-space-xl">
      {/* Spam trap: hidden from people, bots fill it in. Named so browser autofill never recognises it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="visit-hp">Leave this empty</label>
        <input ref={trap} id="visit-hp" name="hp_leave_empty" type="text" tabIndex={-1} autoComplete="new-password" data-1p-ignore data-lpignore="true" />
      </div>

      <Progress current={index + 1} total={STEPS.length} label={t("progress", { current: index + 1, total: STEPS.length })}>
        {index > 0 && (
          <button type="button" onClick={() => goTo(STEPS[index - 1])} className="type-label text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline">
            ← {t("back")}
          </button>
        )}
      </Progress>

      <div key={step} ref={body} data-step-in className="flex flex-col gap-space-xl">
        {step === "contact" && (
          <Question title={t("startQuestion")}>
            <Field label={t("name")} id="visit-name">
              <input id="visit-name" name="name" required autoComplete="name" placeholder={t("namePlaceholder")} value={name} onChange={(e) => setName(e.target.value)} className={input} />
            </Field>
            <Field label={t("email")} id="visit-email">
              <input id="visit-email" name="email" type="email" required autoComplete="email" placeholder={t("emailPlaceholder")} value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
            </Field>
            <Field label={t("visitPhone")} id="visit-phone">
              <input id="visit-phone" name="phone" type="tel" required autoComplete="tel" placeholder="+40" value={phone} onChange={(e) => setPhone(e.target.value)} className={input} />
            </Field>
          </Question>
        )}

        {step === "location" && (
          <Question title={t("locationQuestion", { name: firstName })}>
            <Field label={t("address")} id="visit-address">
              <input id="visit-address" name="address" required autoComplete="street-address" placeholder={t("addressPlaceholder")} value={address} onChange={(e) => setAddress(e.target.value)} className={input} />
            </Field>
          </Question>
        )}

        {step === "date" && (
          <Question title={t("dateQuestion")} text={t("dateText")}>
            {/* The device's own date picker. Past days are ruled out when it opens: the page is prerendered, so "today" can't be fixed in the HTML. */}
            <Field label={t("date")} id="visit-date">
              <input
                id="visit-date"
                name="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onFocus={(e) => (e.currentTarget.min = today())}
                onPointerDown={(e) => (e.currentTarget.min = today())}
                className={`${input} min-h-[1lh] appearance-none text-left [&::-webkit-date-and-time-value]:text-left`}
              />
            </Field>
          </Question>
        )}

        {step === "files" && (
          <Question title={t("filesQuestion", { name: firstName })} text={t("filesText")}>
            <FilePicker files={files} onChange={setFiles} disabled={pending} />
            <Field label={t("goal")} id="visit-about">
              <textarea id="visit-about" name="about" rows={3} placeholder={t("goalPlaceholder")} value={about} onChange={(e) => setAbout(e.target.value)} className={`${input} resize-none`} />
            </Field>
          </Question>
        )}
      </div>

      {problem && (
        <p role="alert" className="type-body text-ink">
          {problem}
        </p>
      )}

      <Button type="submit" arrow disabled={pending} aria-busy={pending} className="flex w-full items-center justify-between disabled:opacity-60">
        {step !== "files" ? t("next") : uploading ? t("filesUploading", { current: uploading, total: files.length }) : pending ? t("visitSending") : t("submitVisit")}
      </Button>

      {/* GDPR: what happens to the details, beside the button that first saves them. No consent box: the legal basis is answering the request. */}
      {step === "contact" && (
        <p className="type-label-caption -mt-space-md normal-case tracking-[0.04em] text-ink-muted">
          {t("privacyNote")}{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            {t("privacyLink")}
          </Link>
        </p>
      )}
    </form>
  );
}
