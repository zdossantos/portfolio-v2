// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "astro-sitemap";

export default defineConfig({
  integrations: [sitemap()],
  site: process.env.PUBLIC_SITE_URL || "https://www.zdossantos.fr",
});
