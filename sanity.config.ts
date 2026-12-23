"use client";

/**
 * The backend: Sanity Studio mounted at /admin (src/app/admin/[[...tool]]).
 * It opens on Home. The sidebar and the bar above every screen are in
 * src/sanity/components/shell; what they list is in src/sanity/navigation.ts.
 * One login (Sanity), one look (Sanity UI).
 */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { FormWithLanguage } from "./src/sanity/components/LanguageSwitch";
import { PreviewHeader, PreviewNavigator } from "./src/sanity/components/PreviewNavigator";
import { AdminSidebar } from "./src/sanity/components/shell/AdminSidebar";
import { AdminFrame } from "./src/sanity/components/shell/AdminFrame";
import { apiVersion, dataset, projectId, siteUrl } from "./src/sanity/env";
import { schemaTypes, SINGLETON_TYPES } from "./src/sanity/schemaTypes";
import { resolve } from "./src/sanity/presentation/resolve";
import { imagesToDrawStructure, pagesStructure, settingsStructure, typeStructure } from "./src/sanity/structure";
import { theme } from "./src/sanity/theme";
import { homeTool } from "./src/sanity/tools/home";
import { leadsTool } from "./src/sanity/tools/leads";
import { analyticsTool } from "./src/sanity/tools/analytics";
import { drawingTool } from "./src/sanity/tools/drawing";
import { styleGuideTool } from "./src/sanity/tools/style-guide";

/** Singletons can be edited and published, never created again, duplicated or deleted. */
const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "celine-studio",
  title: "Celine Studio",
  // On its own address the admin is the whole site (README, "The admin at its own address")
  basePath: siteUrl ? "/" : "/admin",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev.filter((t) => !SINGLETON_TYPES.includes(t.schemaType)),
      // New project already filed under Residential or HORECA.
      { id: "caseStudy-residential", title: "Residential project", schemaType: "caseStudy", value: { category: "residential" } },
      { id: "caseStudy-horeca", title: "HORECA project", schemaType: "caseStudy", value: { category: "horeca" } },
    ],
  },
  form: { components: { input: FormWithLanguage } },
  document: {
    actions: (prev, { schemaType }) =>
      SINGLETON_TYPES.includes(schemaType) ? prev.filter((a) => a.action && SINGLETON_ACTIONS.has(a.action)) : prev,
    newDocumentOptions: (prev) =>
      prev.filter((item) => !SINGLETON_TYPES.includes(item.templateId) && !item.templateId.startsWith("caseStudy-")),
  },
  plugins: [
    // One tool per entry of the second navigation (src/sanity/navigation.ts): each screen is a list and the open document.
    structureTool({ name: "pages", title: "Pages", structure: pagesStructure }),
    structureTool({
      name: "projects",
      title: "Projects",
      structure: typeStructure("caseStudy", "Projects", ["caseStudy-residential", "caseStudy-horeca"]),
    }),
    structureTool({ name: "testimonials", title: "Testimonials", structure: typeStructure("testimonial", "Testimonials") }),
    structureTool({ name: "faq", title: "FAQ", structure: typeStructure("faq", "FAQ") }),
    structureTool({ name: "team", title: "Team", structure: typeStructure("teamMember", "Team") }),
    structureTool({ name: "images", title: "Images", structure: typeStructure("photo", "Images") }),
    structureTool({ name: "images-to-draw", title: "Images without a drawing", structure: imagesToDrawStructure }),
    structureTool({ name: "settings", title: "Site settings", structure: settingsStructure }),
    // Editor: the page's sections on the left, the page, and the open section on the right.
    presentationTool({
      name: "preview",
      title: "Editor",
      resolve,
      components: {
        unstable_navigator: { component: PreviewNavigator, minWidth: 160, maxWidth: 240 },
        unstable_header: { component: PreviewHeader },
      },
      previewUrl: { initial: siteUrl || "/", previewMode: { enable: "/api/draft-mode/enable", disable: "/api/draft-mode/disable" } },
    }),
    // GROQ playground: only for developers, hidden in production.
    ...(process.env.NODE_ENV === "development" ? [visionTool({ defaultApiVersion: apiVersion })] : []),
  ],
  // Home first, so /admin opens on it. Admin tools call the site's /api/admin routes.
  tools: (prev) => [homeTool(), ...prev, leadsTool(), analyticsTool(), drawingTool(), styleGuideTool()],
  // Keep the login token in the browser (no third-party cookie), so admin tools can show the site's API who is signed in.
  auth: { loginMethod: "token" },
  theme,
  studio: { components: { navbar: AdminSidebar, activeToolLayout: AdminFrame } },
});
