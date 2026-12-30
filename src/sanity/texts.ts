import en from "../../messages/en.json";
import ro from "../../messages/ro.json";

/**
 * The site's own words (menu, form, footer, cookie banner), editable in Site
 * settings → Website texts. The built-in texts stay in messages/*.json: an
 * empty field shows them. Names only screen readers announce stay in code.
 */
type Messages = { [key: string]: string | Messages };
type Text = { name: string; path: string[]; title: string; note?: string; defaults: { ro: string; en: string } };

const GROUPS: { name: string; title: string; from: Record<string, string[]> }[] = [
  { name: "menu", title: "Menu", from: { Nav: ["projects", "residential", "horeca", "process", "studio", "contact", "menu", "close"] } },
  {
    name: "projects",
    title: "Buttons and project lists",
    from: {
      Common: ["bookConsultation", "viewCaseStudy", "caseStudySoon", "nextProject", "residential", "horeca"],
      Home: ["seeAll"],
    },
  },
  {
    name: "stages",
    title: "Project and process stages",
    from: {
      CaseStudy: ["stages.concept", "stages.planning", "stages.renderings", "stages.execution", "deliverables"],
      Process: ["youReceive"],
      OnSite: ["duration", "fee"],
    },
  },
  {
    name: "form",
    title: "Booking form",
    from: {
      Book: ["call", "write"],
      Form: [
        "nameQuestion", "namePlaceholder", "nameMissing", "contactQuestion", "emailPlaceholder", "emailInvalid", "email", "phone",
        "projectQuestion", "types.residential", "typeHints.residential", "types.horeca", "typeHints.horeca",
        "meetingQuestion", "meetings.online", "meetingHints.online", "meetings.inPerson", "meetingHints.inPerson",
        "placeQuestion", "placeText", "timeQuestion", "timeText", "calendarText", "day", "hour", "timeMissing",
        "confirmQuestion", "about", "aboutPlaceholder", "summaryMeeting", "summaryWhen", "submit", "sending",
        "thanks", "thanksAsked", "thanksBooked", "error", "privacyNote", "privacyLink", "back", "next", "enterHint",
      ],
    },
  },
  {
    name: "visitForm",
    title: "Site-visit form",
    from: {
      Form: [
        "startQuestion", "visitPhone", "phoneMissing", "locationQuestion", "address", "addressPlaceholder", "addressMissing", "goal",
        "goalPlaceholder", "dateQuestion", "dateText", "date", "submitVisit", "visitSending", "thanksVisit",
        "filesQuestion", "filesText", "filesAdd", "filesHint", "filesRemove", "filesTooMany", "filesTooBig", "filesWrongType", "filesUploading", "filesFailed",
      ],
    },
  },
  { name: "footer", title: "Footer", from: { Footer: ["explore", "projects", "emailPlaceholder", "tagRes", "tagHoreca", "copyright", "cookieSettings"] } },
  { name: "privacy", title: "Privacy page and cookies", from: { Privacy: ["contents", "updated"], Consent: ["title", "text", "privacy", "accept", "decline"] } },
];

const NOTES: Record<string, string> = {
  "Home.seeAll": "{category} becomes Residential or HORECA.",
  "Form.contactQuestion": "{name} becomes the first name the person wrote.",
  "Form.projectQuestion": "{name} becomes the first name the person wrote.",
  "Form.placeQuestion": "Only for a meeting in person. {name} becomes the first name. The cafés are on the booking page, Form section.",
  "Form.timeText": "When the form offers its own days and hours (no Calendly link on the booking page).",
  "Form.calendarText": "Above the Calendly calendar, when the booking page has a Calendly link.",
  "Form.confirmQuestion": "The last question, before the meeting is booked. {name} becomes the first name.",
  "Form.thanks": "{name} becomes the first name the person wrote. Also after a site-visit request.",
  "Form.visitPhone": "Required: the studio calls before the visit.",
  "Form.thanksVisit": "After a site-visit request, under “Thank you, {name}.”",
  "Form.filesQuestion": "The last step. {name} becomes the first name.",
  "Form.filesHint": "Keep the numbers as they are: the form enforces them.",
  "Form.filesTooBig": "{file} becomes the file’s name.",
  "Form.filesFailed": "{email} becomes the studio’s address.",
  "Form.locationQuestion": "The second question. {name} becomes the first name.",
  "Form.thanksAsked": "After asking for a day and an hour in the form.",
  "Form.thanksBooked": "After booking in Calendly.",
  "Form.error": "{email} becomes the studio’s address.",
  "Form.privacyNote": "Under the email question; the privacy policy link follows it.",
  "Footer.copyright": "{year} becomes the current year.",
  "Privacy.updated": "{date} becomes the date of the last update.",
  "Footer.tagRes": "Beside Residential projects in the footer.",
  "Footer.tagHoreca": "Beside HORECA projects in the footer.",
};

function read(messages: Messages, path: string[]): string {
  const value = path.reduce<string | Messages | undefined>((m, k) => (typeof m === "object" ? m[k] : undefined), messages);
  if (typeof value !== "string") throw new Error(`No message ${path.join(".")}`);
  return value;
}

export const TEXT_GROUPS: { name: string; title: string; texts: Text[] }[] = GROUPS.map((group) => ({
  name: group.name,
  title: group.title,
  texts: Object.entries(group.from).flatMap(([namespace, keys]) =>
    keys.map((key) => {
      const path = [namespace, ...key.split(".")];
      const defaults = { ro: read(ro as Messages, path), en: read(en as Messages, path) };
      return {
        name: path.map((p, i) => (i ? p[0].toUpperCase() + p.slice(1) : p.toLowerCase())).join(""),
        path,
        title: defaults.en.length > 48 ? `${defaults.en.slice(0, 46)}…` : defaults.en,
        note: NOTES[path.join(".")],
        defaults,
      };
    }),
  ),
}));

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();

/** Curly braces mark what the site fills in, so an edited text has to keep exactly those. */
export function checkText(value: string | null | undefined, builtIn: string): string | null {
  if (!value?.trim()) return null;
  const stray = value.replace(/\{\w+\}/g, "").match(/[{}<>]/);
  if (stray) return `Remove “${stray[0]}”`;
  if (placeholders(value) === placeholders(builtIn)) return null;
  const needed = builtIn.match(/\{\w+\}/g);
  return needed ? `Keep ${needed.join(" and ")} in the text, once` : "This text can’t have anything in curly braces";
}

export type SavedTexts = Record<string, Record<string, string | null> | null> | null | undefined;

/** The built-in messages with the edited texts over them; one that would break the site is skipped. */
export function withSavedTexts<T extends object>(messages: T, saved: SavedTexts, locale: "ro" | "en"): T {
  if (!saved) return messages;
  const result = structuredClone(messages) as Messages;
  for (const group of TEXT_GROUPS) {
    for (const text of group.texts) {
      const value = saved[group.name]?.[text.name];
      if (!value?.trim() || checkText(value, text.defaults[locale])) continue;
      const parent = text.path.slice(0, -1).reduce<Messages>((m, k) => m[k] as Messages, result);
      // An apostrophe opens a quoted part in ICU messages: doubled, it is just an apostrophe
      parent[text.path.at(-1)!] = value.replaceAll("'", "''");
    }
  }
  return result as T;
}
