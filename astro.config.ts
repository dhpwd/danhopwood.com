import { defineConfig, envField, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import { transformerFileName } from "./src/utils/transformers/fileName";
import { transformerListLines } from "./src/utils/transformers/listLines";
import { remarkFigureCaptions } from "./src/utils/remarkFigureCaptions";
import { rehypeTableLabels } from "./src/utils/rehypeTableLabels";
import { rehypeImageSizes } from "./src/utils/rehypeImageSizes";
import { SITE } from "./src/config";
import { getPostModDates } from "./src/utils/getPostModDates";
import { markdownTwins } from "./src/utils/markdownTwins";

// Post URL path -> last-modified date, for sitemap <lastmod> freshness signals.
const postModDates = getPostModDates();

export default defineConfig({
  site: SITE.website,
  trailingSlash: "never",
  integrations: [
    sitemap({
      filter: page => SITE.showArchives || !page.endsWith("/archives"),
      serialize(item) {
        const path = new URL(item.url).pathname.replace(/\/$/, "") || "/";
        const lastmod = postModDates.get(path);
        if (lastmod) item.lastmod = lastmod.toISOString();
        return item;
      },
    }),
    mdx(),
    markdownTwins(),
  ],
  markdown: {
    remarkPlugins: [
      remarkToc,
      [remarkCollapse, { test: "Table of contents" }],
      remarkFigureCaptions,
    ],
    rehypePlugins: [rehypeTableLabels, rehypeImageSizes],
    shikiConfig: {
      // For more themes, visit https://shiki.style/themes
      themes: { light: "vitesse-light", dark: "vitesse-dark" },
      defaultColor: false,
      wrap: false,
      transformers: [
        transformerFileName({ style: "v2", hideDot: false }),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerNotationDiff({ matchAlgorithm: "v3" }),
        transformerListLines(),
      ],
    },
  },
  vite: {
    // eslint-disable-next-line
    // @ts-ignore
    // This will be fixed in Astro 6 with Vite 7 support
    // See: https://github.com/withastro/astro/issues/14030
    plugins: [tailwindcss()],
    server: {
      // Dev previews are served from the cloud box and opened on the laptop
      // over the tailnet by MagicDNS name. Vite rejects any hostname it does
      // not know, so the name is allowed here.
      allowedHosts: ["cloud-box"],
    },
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
    build: {
      // See "Nested CSS and the CSS build target" in docs/patterns/astro-build.md
      cssTarget: ["chrome111", "firefox128", "safari16.4", "ios16.4"],
    },
  },
  image: {
    responsiveStyles: true,
    layout: "constrained",
  },
  env: {
    schema: {
      PUBLIC_GOOGLE_SITE_VERIFICATION: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
      PUBLIC_WEB3FORMS_ACCESS_KEY: envField.string({
        access: "public",
        context: "client",
        optional: true,
      }),
    },
  },
  experimental: {
    preserveScriptOrder: true,
    fonts: [
      {
        name: "Geist",
        cssVariable: "--font-geist",
        provider: fontProviders.google(),
        fallbacks: ["sans-serif"],
        weights: [400, 500, 600, 700],
        styles: ["normal"],
      },
      {
        name: "Geist Mono",
        cssVariable: "--font-geist-mono",
        provider: fontProviders.google(),
        fallbacks: ["monospace"],
        weights: [400, 500, 600, 700],
        styles: ["normal"],
      },
    ],
  },
});
