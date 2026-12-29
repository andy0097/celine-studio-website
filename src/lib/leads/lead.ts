/**
 * A request from the site, as its form sends it and the leads store keeps it.
 * Consultations come from the step-by-step booking form: saved as soon as the
 * person gives a name and an email ("started"), then each answer; "finished"
 * once a meeting is booked. Site visits come from the site-visit form, whole.
 */

/**
 * Which form it came from. Leads saved before this field existed count as
 * site visits when their project type is "onSite", consultations otherwise.
 */
export const LEAD_KINDS = ["consultation", "siteVisit"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

/** "onSite": a site visit (and requests sent through the old form). */
export const PROJECT_TYPES = ["residential", "horeca", "onSite"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];
/** The two the form offers. */
export const FORM_PROJECT_TYPES = ["residential", "horeca"] as const satisfies readonly ProjectType[];

export const MEETINGS = ["online", "inPerson"] as const;
export type Meeting = (typeof MEETINGS)[number];

/** The form's questions, in order. A lead remembers the one its person reached. */
export const STEPS = ["name", "contact", "project", "meeting", "place", "time", "confirm", "done"] as const;
export type Step = (typeof STEPS)[number];

export type Lead = {
  /** Consultation when left out. */
  kind?: LeadKind;
  name: string;
  email: string;
  phone: string | null;
  projectType: ProjectType | null;
  meeting: Meeting | null;
  /** The café chosen for a meeting in person. */
  place: string | null;
  /** The day and hour asked for, Oradea time, "2027-01-05T10:00"; null when booked in Calendly. */
  slot: string | null;
  /** Booked in the studio's Calendly rather than asked for in the form. */
  calendly: boolean;
  city: string | null;
  /** The person's note before the meeting. */
  about: string | null;
  /** Site visits: where the site is. */
  address?: string | null;
  /** Site visits: the day they would like, "2027-01-15". */
  preferredDate?: string | null;
  locale: "ro" | "en";
  sourcePage: string | null;
};

/** The answers after name and email; each is checked before it is stored. */
export type Answers = Partial<Pick<Lead, "projectType" | "meeting" | "place" | "slot" | "about" | "calendly">>;

const LIMITS = { name: 200, email: 320, phone: 50, city: 200, about: 5000, sourcePage: 300, place: 200, address: 300 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLOT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function clip(value: unknown, key: keyof typeof LIMITS) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, LIMITS[key]);
  return trimmed || null;
}

/** Who is asking: the first two questions. Null when the name or email is missing or malformed. */
export function parseContact(input: { name?: unknown; email?: unknown; phone?: unknown; sourcePage?: unknown }) {
  const name = clip(input.name, "name");
  const email = clip(input.email, "email");
  if (!name || !email || !EMAIL.test(email)) return null;
  return { name, email, phone: clip(input.phone, "phone"), sourcePage: clip(input.sourcePage, "sourcePage") };
}

/** The answers that are well formed; anything else is left out. */
export function parseAnswers(input: Record<string, unknown> | null | undefined): Answers {
  const answers: Answers = {};
  if (!input) return answers;
  if ((FORM_PROJECT_TYPES as readonly unknown[]).includes(input.projectType)) answers.projectType = input.projectType as ProjectType;
  if ((MEETINGS as readonly unknown[]).includes(input.meeting)) answers.meeting = input.meeting as Meeting;
  if ("place" in input) answers.place = clip(input.place, "place");
  if ("slot" in input) answers.slot = typeof input.slot === "string" && SLOT.test(input.slot) ? input.slot : null;
  if ("about" in input) answers.about = clip(input.about, "about");
  if (input.calendly === true) answers.calendly = true;
  return answers;
}

export const isStep = (value: unknown): value is Step => (STEPS as readonly unknown[]).includes(value);

/**
 * A site-visit request from its form. Null when a required answer is missing
 * or malformed: a visit needs a place to go and a number to call before it.
 */
export function parseSiteVisit(form: FormData, locale: Lead["locale"]): Lead | null {
  const get = (key: string) => form.get(key);
  const contact = parseContact({ name: get("name"), email: get("email"), phone: get("phone"), sourcePage: get("sourcePage") });
  const address = clip(get("address"), "address");
  if (!contact || !contact.phone || !address) return null;
  const date = get("date");
  return {
    kind: "siteVisit",
    ...contact,
    projectType: "onSite",
    meeting: null,
    place: null,
    slot: null,
    calendly: false,
    city: null,
    address,
    preferredDate: typeof date === "string" && DATE.test(date) ? date : null,
    about: clip(get("about"), "about"),
    locale,
  };
}
