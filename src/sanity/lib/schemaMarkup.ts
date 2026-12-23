import { stegaClean } from "next-sanity";
import { SITE_URL, pageUrl, type PageHref } from "@/i18n/metadata";
import type { Locale } from "@/i18n/routing";
import type { CaseStudyContent, FaqItem, Seo, Settings } from "./content-types";
import { businessName } from "./site";

/**
 * Schema markup (JSON-LD) written from the content itself, so it never says
 * something the page doesn't: the studio on Home, the page and its
 * breadcrumbs elsewhere, the questions a page shows, and each project.
 * What an editor adds in "Extra schema markup" is appended.
 */
type Node = Record<string, unknown>;

const STUDIO_ID = `${SITE_URL}/#studio`;
const absolute = (src: string | null | undefined) => (src ? new URL(src, SITE_URL).href : undefined);

function studio(settings: Settings | null): Node {
  const contact = settings?.contact;
  const links = (settings?.footer?.legalLinks ?? []).filter((l) => l.kind === "external" && l.url?.startsWith("http")).map((l) => l.url);
  return {
    "@type": "ProfessionalService",
    "@id": STUDIO_ID,
    name: businessName(settings),
    url: SITE_URL,
    description: settings?.seo?.description || undefined,
    image: absolute(contact?.photo ?? settings?.seo?.image),
    email: contact?.email || undefined,
    telephone: contact?.phone || undefined,
    address: contact?.address || undefined,
    sameAs: links.length ? links : undefined,
  };
}

/** The extra markup of a page. Checked again here: a draft may still be half written. */
function extra(seo: Seo): Node[] {
  if (!seo?.schemaMarkup) return [];
  try {
    const parsed: unknown = JSON.parse(seo.schemaMarkup);
    const nodes = (Array.isArray(parsed) ? parsed : [parsed]).filter((n): n is Node => !!n && typeof n === "object" && !Array.isArray(n));
    // The page writes one shared @context, and takes a nested @graph apart
    return nodes.flatMap((node) => {
      const { "@graph": graph, ...own } = node;
      delete own["@context"];
      return [...(Object.keys(own).length ? [own] : []), ...(Array.isArray(graph) ? (graph as Node[]) : [])];
    });
  } catch {
    return [];
  }
}

export function schemaMarkup({
  href,
  locale,
  title,
  seo,
  settings,
  questions = [],
  project,
}: {
  href: PageHref;
  locale: Locale;
  title: string | null | undefined;
  seo: Seo;
  settings: Settings | null;
  /** The questions the page shows. */
  questions?: FaqItem[];
  project?: CaseStudyContent;
}): Node[] {
  const inLocale = typeof href === "function" ? href(locale) : href;
  const url = pageUrl(inLocale, locale);
  const home = pageUrl("/", locale);
  const nodes: Node[] = [];

  if (inLocale === "/") {
    nodes.push(studio(settings), {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: businessName(settings),
      url: home,
      inLanguage: locale,
      publisher: { "@id": STUDIO_ID },
    });
  } else {
    nodes.push(
      { "@type": "WebPage", "@id": url, url, name: seo?.title || title, description: seo?.description || undefined, inLanguage: locale, about: { "@id": STUDIO_ID } },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: businessName(settings), item: home },
          { "@type": "ListItem", position: 2, name: title, item: url },
        ],
      },
    );
  }
  if (project) {
    nodes.push({
      "@type": "CreativeWork",
      name: project.title,
      description: project.lead || project.summary || undefined,
      image: absolute(project.hero?.src ?? project.cover?.src),
      url,
      inLanguage: locale,
      locationCreated: project.location ? { "@type": "Place", name: project.location } : undefined,
      dateCreated: project.year ? String(project.year) : undefined,
      creator: { "@type": "ProfessionalService", "@id": STUDIO_ID, name: businessName(settings), url: SITE_URL },
    });
  }
  if (questions.length) {
    nodes.push({
      "@type": "FAQPage",
      mainEntity: questions.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
    });
  }
  return stegaClean([...nodes, ...extra(seo)]);
}
