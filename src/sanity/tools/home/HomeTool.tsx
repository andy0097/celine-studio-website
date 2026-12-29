"use client";

import { ArrowRightIcon } from "@sanity/icons/ArrowRight";
import { CaseIcon } from "@sanity/icons/Case";
import { CogIcon } from "@sanity/icons/Cog";
import { CommentIcon } from "@sanity/icons/Comment";
import { DocumentIcon } from "@sanity/icons/Document";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { ImageIcon } from "@sanity/icons/Image";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { TranslateIcon } from "@sanity/icons/Translate";
import { UsersIcon } from "@sanity/icons/Users";
import type { ComponentType, ReactNode } from "react";
import { useCurrentUser, useWorkspace } from "sanity";
import { useNav } from "../../components/shell/useNav";
import "./home.css";
import { useOverview, type FormStats, type Item, type Overview } from "./useOverview";

const ICONS: Record<string, ComponentType> = {
  pages: DocumentIcon,
  settings: CogIcon,
  projects: CaseIcon,
  images: ImageIcon,
  testimonials: CommentIcon,
  faq: HelpCircleIcon,
  team: UsersIcon,
};

const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

function greeting() {
  const hour = new Date().getHours();
  return hour < 5 || hour >= 18 ? "Good evening" : hour < 12 ? "Good morning" : "Good afternoon";
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function ago(iso: string) {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60000);
  if (minutes > -1) return "just now";
  if (minutes > -60) return relative.format(minutes, "minute");
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), "hour");
  if (minutes > -60 * 24 * 30) return relative.format(Math.round(minutes / 60 / 24), "day");
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

type Todo = { key: string; icon: ComponentType; title: string; detail: string; action: string; to: { tool: string; document?: string } };

/** What waits for a person, most pressing first. */
function todos({ items, images, drawn }: Overview, newLeads: number): Todo[] {
  const document = (item: Item) => ({ tool: item.tool, document: item.id });
  const drafts = items.filter((i) => i.draft);
  const untranslated = items.filter((i) => i.missing > 0);
  return [
    ...(newLeads
      ? [
          {
            key: "leads",
            icon: EnvelopeIcon,
            title: many(newLeads, "new consultation request"),
            detail: "From the booking form",
            action: "Open requests",
            to: { tool: "leads" },
          },
        ]
      : []),
    ...drafts.slice(0, 4).map((i) => ({
      key: `draft-${i.id}`,
      icon: ICONS[i.tool],
      title: `${i.title} is not published yet`,
      detail: `${i.kind} · edited ${ago(i.updated)}`,
      action: "Review",
      to: document(i),
    })),
    ...untranslated.slice(0, 3).map((i) => ({
      key: `translate-${i.id}`,
      icon: TranslateIcon,
      title: `${i.title} has ${many(i.missing, "text")} without English`,
      detail: i.kind,
      action: "Translate",
      to: document(i),
    })),
    ...(images > drawn
      ? [
          {
            key: "drawings",
            icon: SparklesIcon,
            title: `${many(images - drawn, "image has", "images have")} no drawing`,
            detail: "The drawing shows when the pointer is over the photo",
            action: "Make drawings",
            to: { tool: "drawing" },
          },
        ]
      : []),
  ];
}

/** The rest of the greeting: how the website stands, in one sentence. */
function summary({ items, untranslated }: Overview, newLeads: number) {
  const drafts = items.filter((i) => i.draft).length;
  const parts = [
    newLeads && `${many(newLeads, "request")} to answer`,
    drafts && `${many(drafts, "edit")} to publish`,
    untranslated && `${many(untranslated, "text")} to translate`,
  ].filter(Boolean) as string[];
  if (!parts.length) return "Everything on the website is published and translated.";
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
  return `You have ${list}.`;
}

export function HomeTool() {
  const firstName = useCurrentUser()?.name?.split(" ")[0];
  const { title } = useWorkspace();
  const { linkTo } = useNav();
  const { content, failed, newLeads, form } = useOverview();

  return (
    <div className="home">
      <header className="home-header">
        <h1 className="home-title">
          {greeting()}
          {firstName && `, ${firstName}`}.{" "}
          <span>
            {content ? summary(content, newLeads) : failed ? "The content could not be loaded. Reload to try again." : `This is the ${title} website.`}
          </span>
        </h1>
        <a className="admin-button" data-main {...linkTo({ title: "Editor", tool: "preview" })}>
          Edit the website
          <ArrowRightIcon />
        </a>
      </header>
      {content && (
        <>
          <div className="home-figures">
            {form && <BookingForm {...form} />}
            <Projects {...content} />
            <Translation {...content} />
            <Drawings {...content} />
          </div>
          <div className="home-lists">
            <NeedsYou todos={todos(content, newLeads)} />
            <Recent items={content.items.slice(0, 6)} />
          </div>
        </>
      )}
    </div>
  );
}

function Card({ title, aside, children }: { title: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="home-card">
      <div className="home-card-top">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Figure({ value, children }: { value: ReactNode; children: ReactNode }) {
  return (
    <p className="home-figure">
      <strong>{value}</strong> {children}
    </p>
  );
}

/** A row of small bars: `parts` are how many of each colour. */
function Bars({ parts }: { parts: { tone: "ink" | "green" | "empty"; count: number }[] }) {
  return (
    <div className="home-bars" aria-hidden="true">
      {parts.flatMap(({ tone, count }) => Array.from({ length: count }, (_, i) => <span key={`${tone}${i}`} data-tone={tone} />))}
    </div>
  );
}

/** Started and finished booking forms: the bars show each started one, green when it was finished. */
function BookingForm({ started, finished, days }: FormStats) {
  const { linkTo } = useNav();
  const share = started ? Math.round((finished / started) * 100) : 0;
  // At most 40 bars, so a busy month still fits
  const scale = Math.min(1, 40 / Math.max(started, 1));
  return (
    <Card
      title="Booking form"
      aside={
        <a className="home-action" {...linkTo({ title: "Leads", tool: "leads" })}>
          <span>Requests</span>
          <ArrowRightIcon />
        </a>
      }
    >
      <Figure value={finished}>
        finished of {started} started{started > 0 && ` (${share}%)`}, last {days} days
      </Figure>
      <Bars
        parts={[
          { tone: "green", count: Math.round(finished * scale) },
          { tone: "empty", count: Math.round(started * scale) - Math.round(finished * scale) },
        ]}
      />
    </Card>
  );
}

function Projects({ residential, horeca }: Overview) {
  return (
    <Card title="Projects">
      <Figure value={residential + horeca}>
        {residential} residential, {horeca} HORECA
      </Figure>
      <Bars
        parts={[
          { tone: "ink", count: residential },
          { tone: "green", count: horeca },
        ]}
      />
    </Card>
  );
}

function Translation({ texts, untranslated }: Overview) {
  // Rounded down, so it only says 100% when nothing is missing
  const share = texts ? Math.floor(((texts - untranslated) / texts) * 100) : 100;
  return (
    <Card title="English translation">
      <div className="home-ring">
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="15.5" pathLength="100" />
          <circle cx="18" cy="18" r="15.5" pathLength="100" strokeDasharray={share < 100 ? `${share} 100` : undefined} />
          <text x="18" y="18">
            {share}%
          </text>
        </svg>
        <dl>
          <dt>Translated</dt>
          <dd>{texts - untranslated}</dd>
          <dt>Missing</dt>
          <dd>{untranslated}</dd>
        </dl>
      </div>
    </Card>
  );
}

function Drawings({ images, drawn }: Overview) {
  return (
    <Card title="Images with a drawing">
      <Figure value={drawn}>of {many(images, "image")}</Figure>
      <Bars
        parts={[
          { tone: "green", count: drawn },
          { tone: "empty", count: images - drawn },
        ]}
      />
    </Card>
  );
}

function NeedsYou({ todos }: { todos: Todo[] }) {
  const { linkTo } = useNav();
  return (
    <Card
      title={
        <>
          Needs you {todos.length > 0 && <span className="home-badge">{todos.length}</span>}
        </>
      }
    >
      {todos.length === 0 && <p className="home-empty">Nothing is waiting for you.</p>}
      <ul className="home-rows">
        {todos.map((t, i) => (
          <li key={t.key}>
            <a className="home-row" data-first={i === 0 || undefined} {...linkTo({ title: t.title, ...t.to })}>
              <span className="home-icon">
                <t.icon />
              </span>
              <span className="home-text">
                <span>{t.title}</span>
                <span>{t.detail}</span>
              </span>
              <span className={i === 0 ? "admin-button" : "home-action"} data-main={i === 0 || undefined}>
                <span>{t.action}</span>
                <ArrowRightIcon />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Recent({ items }: { items: Item[] }) {
  const { linkTo } = useNav();
  return (
    <Card title="Last edited">
      <ul className="home-rows">
        {items.map((item) => {
          const Icon = ICONS[item.tool];
          return (
            <li key={item.id}>
              <a className="home-row" {...linkTo({ title: item.title, tool: item.tool, document: item.id })}>
                <span className="home-icon">
                  <Icon />
                </span>
                <span className="home-text">
                  <span>{item.title}</span>
                  <span>{item.kind}</span>
                </span>
                <span className="home-when">{ago(item.updated)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
