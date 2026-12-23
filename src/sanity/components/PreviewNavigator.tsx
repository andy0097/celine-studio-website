"use client";

import { EyeClosedIcon } from "@sanity/icons/EyeClosed";
import { Badge, Box, Button, Card, Flex, Select, Stack, Text } from "@sanity/ui";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useClient, useEditState } from "sanity";
import { usePresentationNavigate, usePresentationParams, type PreviewHeaderProps } from "sanity/presentation";
import { apiVersion } from "../env";
import { missingTranslations, setEditLanguage, useEditLanguage } from "../language";
import { PAGES } from "../presentation/pages";
import { href, pageAt, projectUrl } from "../presentation/resolve";
import { OUTLINE } from "../schemaTypes/fields";
import type { SchemaLocale } from "../schemaTypes/localized";

type Project = { _id: string; title: string | null; ro: string | null; en: string | null };
type Navigate = (preview: string | undefined, document?: { type: string; id: string; path?: string }) => void;

/** Every project with a page of its own. */
function useProjects() {
  const client = useClient({ apiVersion });
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => {
    client
      .withConfig({ perspective: "drafts" })
      .fetch<Project[]>(
        `*[_type == "caseStudy" && hasPage != false && defined(slug.ro.current)] | order(category desc, number asc){
          _id, "title": title.ro, "ro": slug.ro.current, "en": coalesce(slug.en.current, slug.ro.current)
        }`,
      )
      .then(setProjects, () => undefined);
  }, [client]);
  return projects;
}

/** Stands for the texts every page shares, which are in the site settings. */
const SHARED = "siteSettings";

const publishedId = (id: string) => id.replace(/^drafts\./, "");

/** The page in the preview: its document, and its address in both languages. */
function useCurrentPage(projects: Project[]) {
  const params = usePresentationParams();
  return useMemo(() => {
    const at = pageAt(params.preview);
    if ("path" in at) return { locale: at.locale, type: at.type, id: at.type, url: (l: SchemaLocale) => href(at.path, l) };
    if ("slug" in at) {
      const project = projects.find((p) => p[at.locale] === at.slug);
      if (project) return { locale: at.locale, type: at.type, id: publishedId(project._id), url: (l: SchemaLocale) => projectUrl(project[l] ?? "", l) };
    }
    return { locale: at.locale, type: null, id: null, url: null };
  }, [params.preview, projects]);
}

/**
 * Left of the live preview: which page is shown, its sections in order, and
 * the components it has beside them. Choosing one opens only that on the right.
 */
export function PreviewNavigator() {
  const params = usePresentationParams();
  const navigate = usePresentationNavigate() as Navigate;
  const projects = useProjects();
  const language = useEditLanguage();
  const page = useCurrentPage(projects);

  const open = (id: string) => {
    const project = projects.find((p) => publishedId(p._id) === id);
    const single = PAGES.find((p) => p.type === id);
    if (project) navigate(projectUrl(project[language] ?? "", language), { type: "caseStudy", id });
    else if (single) navigate(href(single.path, language), { type: id, id });
  };

  return (
    <Card tone="transparent" height="fill">
      <Box className="admin-navigator" overflow="auto" padding={3}>
        <Stack gap={4}>
          <Select aria-label="Page" value={page.id ?? ""} onChange={(e) => open(e.currentTarget.value)}>
            {!page.id && <option value="">Choose a page</option>}
            <optgroup label="Pages">
              {PAGES.map((p) => (
                <option key={p.type} value={p.type}>
                  {p.title}
                </option>
              ))}
            </optgroup>
            {projects.length > 0 && (
              <optgroup label="Projects">
                {projects.map((p) => (
                  <option key={p._id} value={publishedId(p._id)}>
                    {p.title}
                  </option>
                ))}
              </optgroup>
            )}
          </Select>
          <Outline
            key={page.id}
            type={page.type}
            id={page.id}
            open={params.type === "siteSettings" ? SHARED : params.id && publishedId(params.id) === page.id ? params.path : undefined}
            onOpen={(path) =>
              navigate(undefined, path === SHARED ? { type: "siteSettings", id: "siteSettings", path: "footer" } : { type: page.type!, id: page.id!, path })
            }
          />
        </Stack>
      </Box>
    </Card>
  );
}

const at = (value: unknown, path: string) => path.split(".").reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], value);

type OutlineProps = { type: string | null; id: string | null; open?: string; onOpen: (path: string) => void };

function Outline({ type, id, open, onOpen }: OutlineProps) {
  // Without a page only the shared texts are left
  const { draft, published } = useEditState(id ?? SHARED, type ?? SHARED);
  const doc = type ? (draft ?? published) : null;
  const outline = (type && OUTLINE[type]) || [];
  const missing = useMemo(() => missingTranslations(doc).length, [doc]);

  const item = (path: string, title: string) => {
    const value = at(doc, path) as { visible?: boolean } | undefined;
    return (
      <Item
        key={path}
        title={title}
        hidden={value?.visible === false}
        untranslated={missingTranslations(value).length}
        selected={!!open && (open === path || open.startsWith(`${path}.`))}
        onClick={() => onOpen(path)}
      />
    );
  };

  return (
    <>
      {type && <Group title="Sections">{outline.filter((s) => s.path !== "seo").map((s) => item(s.path, s.title))}</Group>}
      <Group title="Components">
        {outline.filter((s) => s.path === "seo").map((s) => item(s.path, s.title))}
        {item(SHARED, "Menu and footer")}
      </Group>
      {type && (
        <Box paddingX={3}>
          <Text size={1} muted>
            {!doc ? "This page has no content yet." : missing ? `${missing} ${missing === 1 ? "text" : "texts"} still to translate into English.` : "Everything is translated."}
          </Text>
        </Box>
      )}
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap={1} role="group" aria-label={title}>
      <span className="admin-group-name" aria-hidden="true">
        {title}
      </span>
      {children}
    </Stack>
  );
}

type ItemProps = { title: string; hidden: boolean; untranslated: number; selected: boolean; onClick: () => void };

function Item({ title, hidden, untranslated, selected, onClick }: ItemProps) {
  return (
    <Button mode="bleed" justify="flex-start" selected={selected} onClick={onClick} padding={3}>
      <Flex align="center" gap={2} style={{ width: "100%" }}>
        <Box flex={1}>
          <Text size={1} muted={hidden} weight={selected ? "medium" : "regular"}>
            {title}
          </Text>
        </Box>
        {hidden && (
          <Text size={1} muted title="Hidden on the site">
            <EyeClosedIcon />
          </Text>
        )}
        {untranslated > 0 && (
          <Badge tone="caution" fontSize={0} title={`${untranslated} still to translate`}>
            EN {untranslated}
          </Badge>
        )}
      </Flex>
    </Button>
  );
}

/**
 * Keeps the RO / EN switch and the previewed page in the same language:
 * the switch turns the page over, and following a link to the other
 * language turns the switch.
 */
export function PreviewHeader(props: PreviewHeaderProps) {
  const { preview } = usePresentationParams();
  const navigate = usePresentationNavigate() as Navigate;
  const language = useEditLanguage();
  const page = useCurrentPage(useProjects());
  const last = useRef<{ preview?: string; language: SchemaLocale }>({ language });

  useEffect(() => {
    const before = last.current;
    last.current = { preview, language };
    if (!preview || page.locale === language) return;
    if (before.language !== language || before.preview === undefined) {
      if (page.url) navigate(page.url(language));
    } else if (before.preview !== preview) {
      setEditLanguage(page.locale);
    }
  }, [preview, language, page, navigate]);

  return props.renderDefault(props);
}
