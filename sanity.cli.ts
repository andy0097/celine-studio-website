/** Settings for the `sanity` command line (schema deploy, typegen, dataset import, CORS…). */
import { resolve } from "node:path";
import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./src/sanity/env";

export default defineCliConfig({
  api: { projectId, dataset },
  // Only for the admin built on its own (npm run studio:build): the same "@/" imports as the website
  vite: (config) => ({ ...config, resolve: { ...config.resolve, alias: { ...config.resolve?.alias, "@": resolve(process.cwd(), "src") } } }),
});
