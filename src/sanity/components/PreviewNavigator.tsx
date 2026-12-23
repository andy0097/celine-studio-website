"use client";

import { EyeClosedIcon } from "@sanity/icons/EyeClosed";
import { Badge, Box, Button, Card, Flex, Select, Stack, Text } from "@sanity/ui";
import { useEffect, useMemo, useRef, useState } from "react";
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
 * Left of the live preview: which page is shown, and its sections in order.
 * Choosing one opens only that section on the right.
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
          {page.type && page.id && (
            <Sections
              key={page.id}
              type={page.type}
              id={page.id}
              open={params.id && publishedId(params.id) === page.id ? params.path : undefined}
              onOpen={(path) => navigate(undefined, { type: page.type!, id: page.id!, path })}
            />
          )}
          <Box paddingX={2}>
            <Button
              width="fill"
              justify="flex-start"
              mode="bleed"
              fontSize={1}
              text="Menu and footer texts"
              selected={params.type === "siteSettings"}
              onClick={() => navigate(undefined, { type: "siteSettings", id: "siteSettings" })}
            />
          </Box>
        </Stack>
      </Box>
    </Card>
  );
}

const at = (value: unknown, path: string) => path.split(".").reduce<unknown>((v, key) => (v as Record<string, unknown> | undefined)?.[key], value);

function Sections({ type, id, open, onOpen }: { type: string; id: string; open?: string; onOpen: (path: string) => void }) {
  const { draft, published } = useEditState(id, type);
  const doc = draft ?? published;
  const sections = OUTLINE[type] ?? [];
  const missing = useMemo(() => missingTranslations(doc).length, [doc]);

  return (
    <Stack gap={1}>
      {sections.map((s) => {
        const value = at(doc, s.path) as { visible?: boolean } | undefined;
        const untranslated = missingTranslations(value).length;
        const selected = !!open && (open === s.path || open.startsWith(`${s.path}.`));
        return (
          <Button key={s.path} mode="bleed" justify="flex-start" selected={selected} onClick={() => onOpen(s.path)} padding={3}>
            <Flex align="center" gap={2} style={{ width: "100%" }}>
              <Box flex={1}>
                <Text size={1} muted={value?.visible === false} weight={selected ? "medium" : "regular"}>
                  {s.title}
                </Text>
              </Box>
              {value?.visible === false && (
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
      })}
      <Box paddingX={3} paddingTop={3}>
        <Text size={1} muted>
          {!doc ? "This page has no content yet." : missing ? `${missing} ${missing === 1 ? "text" : "texts"} still to translate into English.` : "Everything is translated."}
        </Text>
      </Box>
    </Stack>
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
