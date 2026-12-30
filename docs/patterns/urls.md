# URLs and internal links

**Problem:** production URLs carry no trailing slash, but no single setting enforces that. Astro's `trailingSlash` doesn't reach production for a static build, and the RSS helper ignores it entirely.

**Solution:** three settings, each covering a layer the others can't.

1. `vercel.json` `trailingSlash: false` – issues the 308 redirect in production. This is the setting that actually enforces the rule
2. `astro.config.ts` `trailingSlash: "never"` – makes the dev server and `Astro.url` behave like production, and makes `pnpm preview` answer a path with a trailing slash with the 404 page where production redirects it. For a static build it reaches no further than that, since trailing slashes on prerendered pages are the host's business
3. `src/pages/rss.xml.ts` `trailingSlash: false` – Astro's RSS helper appends slashes by default, regardless of the Astro config

**Renamed slugs:** the legacy redirects are `routes` entries placed first in `vercel.json`. A renamed post gets a 308 from its old path, with or without its trailing slash, and a second from its old `.md` twin, `/posts/<old>.md` to `/posts/<new>.md`, since the `link` header advertises twins. The `writing-loops` redirect predates the twins, so it has no `.md` route. A new renamed-slug redirect goes there too, never under a top-level `redirects` key. Beside `routes`, `vercel build` compiles `redirects` after `{ "handle": "filesystem" }` and the Markdown 404, so an agent asking for Markdown at the old URL would get the 404 – see "Agents asking for Markdown" in `docs/patterns/machine-readability.md`.

**Retired page numbers:** when a list comes to need fewer pages, as when `SITE.postPerPage` goes up, its last numbered pages stop being built. Each paginated list, `/posts` and the tags, has two `routes` entries: one sends any page number to the list's first page, the other sends its `.md` twin to that page's twin. They match every number, built or not, so a new page size needs no new route. A new paginated list needs its own two. They differ from the renamed-slug redirects in two ways, which settle the status and the place of any other redirect too:

- **307, not 308.** Browsers keep a 308, so it suits only an address that never comes back. A retired number is a real page again once the list has grown enough
- **Directly after `{ "handle": "filesystem" }`, not first.** A pattern that can match a built page goes after the filesystem check, so the page answers before the redirect does. It stays above the Markdown 404, which would otherwise answer an agent asking for Markdown

**Writer convention:** omit trailing slashes on internal `/posts/...` links in markdown, anchors included – `/posts/slug#heading`, not `/posts/slug/#heading`. A client-side visit through a redirect loses its `#fragment`: the router follows the redirect with `fetch`, whose `Response.url` has none, so the page opens at the top. An internal link therefore never relies on the trailing-slash 308. Pagefind's index gives its links a trailing slash (`/posts/<slug>/`, from `posts/<slug>/index.html`), so `processResult` in `search.astro` strips it.

**When to use:** adding routes, changing route config or writing internal links.
