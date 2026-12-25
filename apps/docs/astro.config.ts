import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

import cloudflareArtifacts, {
  ENGINEERING_ROUTE,
  WIKI_ROUTE,
  INTERNAL_APPS_ROUTE,
} from "./src/integrations/cloudflare-artifacts";
import { SITE_BASE_PATH, SITE_HOMEPAGE, SITE_ORIGIN } from "./src/lib/paths";
import { REFERENCE, SIDEBAR } from "./src/lib/reference";
import { TERMINAL_STYLE_HASHES } from "./src/lib/terminal-style-hashes";

const ASSET_ROOT = new URL("dist/", import.meta.url);

export default defineConfig({
  site: SITE_ORIGIN,
  base: SITE_BASE_PATH,
  outDir: `dist${SITE_BASE_PATH}`,
  output: "static",
  build: { inlineStylesheets: "never" },
  trailingSlash: "always",
  compressHTML: "jsx",
  markdown: { syntaxHighlight: "prism" },
  security: {
    csp: {
      directives: [
        "base-uri 'self'",
        "connect-src 'self'",
        "default-src 'none'",
        "font-src 'self'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "img-src 'self' data:",
        "object-src 'none'",
      ],
      scriptDirective: { resources: [{ resource: "'self'", kind: "element" }] },
      styleDirective: {
        hashes: [...TERMINAL_STYLE_HASHES],
        resources: [
          { resource: "'self'", kind: "element" },
          { resource: "'unsafe-inline'", kind: "attribute" },
        ],
      },
    },
  },
  integrations: [
    sitemap({
      customPages: [
        `${SITE_ORIGIN}/engineering/`,
        `${SITE_ORIGIN}/engineering/projects/wiki/`,
      ],
      filter: (page) =>
        ![ENGINEERING_ROUTE, WIKI_ROUTE, INTERNAL_APPS_ROUTE].some(
          (route) => page === new URL(route, SITE_HOMEPAGE).href,
        ),
    }),
    starlight({
      title: REFERENCE.package.name,
      description: REFERENCE.package.description,
      favicon: "/favicon.ico",
      disable404Route: true,
      customCss: ["@sarj/design/starlight.css", "./src/styles/global.css"],
      sidebar: SIDEBAR,
      social: [
        { icon: "github", label: "GitHub", href: REFERENCE.package.repository },
      ],
      pagefind: false,
      tableOfContents: false,
      credits: false,
      components: {
        Head: "./src/components/engineering-head.astro",
        Search: "./src/components/disabled-feature.astro",
        TableOfContents: "./src/components/disabled-feature.astro",
        MobileTableOfContents: "./src/components/disabled-feature.astro",
        PageTitle: "@sarj/design/PageAnchor.astro",
        SiteTitle: "./src/components/project-navigation.astro",
        SocialIcons: "./src/components/project-social-icons.astro",
      },
    }),
    cloudflareArtifacts(ASSET_ROOT),
  ],
});
