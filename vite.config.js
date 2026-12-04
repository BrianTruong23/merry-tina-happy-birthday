import { defineConfig } from "vite";

// GitHub Pages serves the site from /<repo>/, so build with that base path.
export default defineConfig({
  base: process.env.GITHUB_PAGES ? "/merry-tina-happy-birthday/" : "/",
});
