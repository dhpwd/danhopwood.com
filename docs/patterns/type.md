# Type

The calls behind these rules, and the options they rejected, are in `docs/design-decisions.md`.

## Three treatments

**Problem:** two typefaces are in play, so per-component font choices drift. A new component that hand-picks a face, a size or a link style breaks the visual system and nothing in the build flags it.

**Solution:** every piece of text takes one of three treatments, each with a fixed style. Pick the treatment and use its shared style – new work adds no face, size or tracking of its own.

- **Prose** – Geist, via `font-app` and the body default. Links carry the dashed underline, the site's signature, at body weight: a text link is `interactive link-underline`, and a linked title's span takes `title-underline`, with no underline at rest – see "The line of ink" in `docs/patterns/small-details.md`. A post's tags are words with the dashed underline. Text a step under the body is `text-small` (15px), which plain CSS reads as `var(--text-small)`. The share row and the footer's profile links are icons – see "Profile and share links are icons" in `docs/design-decisions.md`
- **Titles** – Geist at 600 with balanced wrapping, from the global `h1`–`h6` rule in `global.css`. Three `@utility` blocks there set the scale: `title-hero` for the homepage's headline only, fluid between 32px and 44px, `title-page` for every other page's `h1`, and for the one headline figure a page states (the setup page's price), fluid between 30px and 40px, and `title-item` for a card title or a section heading. In-post headings take the sizes `typography.css` sets – see "Reading measure" in `docs/patterns/post-page.md`. The prose plugin's own heading weights (800, 700, 600) outrank the global rule, so `typography.css` restates the weight and tracking on `.app-prose h1` to `h4`. The weight comes from the heading rule, not from the utilities, so a figure set in `title-page` outside a heading takes `font-semibold` itself
- **Mono** – Geist Mono, for the site name, labels, the eyebrow, dates and metadata, via an explicit `font-mono` or a shared utility. `eyebrow` is the small mono accent line above a page's title. `meta` is the same line in the text colour at 75%, for dates, reading times, counts and the pagination line. `label-caps` is the small uppercase label for a group, with `text-foreground/75` where the label is muted. UI state markers such as `.active-nav` use solid underlines, not dashed

Inline code takes the weight of the text round it (`font-weight: inherit` on `.app-prose code`): 400 in a paragraph, 600 inside `strong` or a heading. The prose plugin sets 600 everywhere, which makes a file name in a sentence read as emphasis.

Nav links are Geist at 500 (`font-medium`), not mono.

Text inside a diagram takes the parts in `Diagram.astro` at the sizes they set, from 12px mono labels and 14px text to 20px names – see `docs/patterns/diagrams.md`.

Both faces load through Astro's experimental fonts API (Google provider, configured in `astro.config.ts`, preloaded by `<Font>` in `Layout.astro`) at weights 400/500/600/700, from one variable file per family. A new weight in that range loads nothing new.

Anti-patterns:

- A mono heading – `font-mono` on a title, or in the global heading rule. Mono runs about a fifth wider, so a long title has to drop a size at 390 to wrap as well
- A title sized by hand (`text-2xl font-bold sm:text-3xl`) in place of `title-page` or `title-item`
- The dashed underline written out (`underline decoration-dashed decoration-1 underline-offset-4`), which rests at full strength and misses a change to `link-underline`
- `text-[0.9375rem]` in place of `text-small`, which a change to the step misses

## Type the classes can't reach

**Problem:** the share cards and Pagefind's results on `/search` can't carry the type utilities' classes, so their type is set in code or CSS of their own, and a change to a utility can pass them by.

**Solution:** each takes its values from the shared styles where it can, and names any copy it keeps.

The share cards set their titles through `titleStyle` in `src/utils/og-templates/shared.js`, which restates `title-page`'s weight, line-height and tracking by hand at card scale. A change to the title treatment updates it too.

Pagefind's results take their type from four flat `#pagefind-search …` rules in `search.astro`. Its `<style>` block opens with `@reference "../styles/global.css";`, so the count line applies `meta` (at weight 400), result titles apply `title-item font-semibold` and excerpts take `var(--text-small)`, and a change to any of them reaches the results. Only the nested-title rule is set by hand, at 16px and weight 500, and it sets the link as well, which Pagefind sizes at 0.9em of its title. Without these rules Pagefind sets a result title at weight 700 and an excerpt at 12.8px. Two more rules set a section match's spacing, so it sits nearer its own excerpt than the one above: 0.75rem above each match, on top of the 8px Pagefind puts above the first, and nothing between its title and its excerpt. The `.pagefind-ui__result-title a` rule is the one hand-written copy of the dashed underline: a result link is a title, and `@apply link-underline` there would underline every result at rest.

**When to use:** changing a type utility, the share cards' titles or the search page's type.

## Quotes are curled as the page is built

**Problem:** Astro's smart punctuation reaches Markdown only, so copy typed in a component keeps its straight quotes and reads as less carefully set than a post. Nothing in the build flags it.

**Solution:** type every quote and apostrophe straight, in a component as in a post. `src/middleware.ts` passes each page's HTML through `curlPageQuotes()` (`src/utils/curlPageQuotes.ts`), which replaces the quote characters in the text of `<body>`, `<template>` contents included, and moves no other byte. It is Astro middleware, so it runs once per page in the build and on each request in `pnpm dev`, and never on the live site. The Markdown twins and Pagefind read the built HTML, so they get the curled text.

`smartQuotes()` decides which way each quote curls from the character before it, so the text is read as the lines a visitor sees:

- A line runs across the elements HTML sets inline (the `INLINE` list) and breaks at any other, so an apostrophe straight after a link reads the link's last letter and closes
- Each child of a flex or grid container is a line of its own, so a quote that opens one label doesn't close against the label before it. `ITEM_CONTAINERS` names the containers, and the Markdown twins read the same list
- A script, a style, an icon or a template is no part of the line it sits in. Astro puts a component's script straight after its first use, which can be mid-sentence
- The line round inline code, or round a flex or grid container, reads it as a word, whatever character it ends in

An apostrophe that starts a word or a year ('til, '26) opens, since the rule exempts only a decade ('90s). Type that one curly, in a component or a post's title.

Left as typed:

- The text of `code`, `pre`, `kbd`, `samp`, `script`, `style`, `textarea` and `option`, which a reader copies, a form sends or a browser runs
- Everything in `<head>`: the title, meta tags and JSON-LD. A post's title and description are already curly there, because the content schema curls them for the feeds, share cards and `llms.txt`, which the middleware leaves alone – see `docs/content-conventions.md`
- Every attribute, `alt` and `aria-label` included. One a visitor sees is curled where it is set: `Field.astro` passes a field's placeholder through `smartQuotes()`, and the `data-label` a table cell shows on a phone comes from a heading Markdown has already curled

**A string a script shows is typed curly**, since the middleware leaves scripts alone. The setup form's two result lines in `cloud-box-setup.astro` are typed this way.

Anti-patterns:

- Curly quotes typed in a component's markup or frontmatter. The next line of copy is typed straight, and a string that also feeds a meta tag, as the setup page's opening paragraph does, changes there too
- `smartQuotes()` round each string in a component, which misses copy typed in the markup
- A step after the build, as `markdownTwins()` is, which leaves `pnpm dev` showing straight quotes
- `smartQuotes()` in a page's script, which adds code to the page for a string that can be typed curly
- The middleware moved to the repo root, where Vercel deploys a `middleware.ts` as Routing Middleware and runs it on page views – see "Agents asking for Markdown" in `docs/patterns/machine-readability.md`

**When to use:** writing copy in a component or a script, adding an attribute a visitor sees, or changing what the middleware leaves alone.

## Don't compensate for the muted underline

The dashed underline is the link signal on its own. `--dashed-decoration` in `global.css` mutes it to 45% of the current colour on purpose, because full-strength 1px dashes read as noise. `link-underline` and `title-underline` set it, so an underline drawn on a span inside a link, like a `/tags` row's name, is muted too, and prose links take it through `@apply link-underline` in `typography.css`. That rule reaches every link inside `.app-prose`, a `.not-prose` block's included, so a link there that shouldn't be underlined takes `no-underline`. Pagefind's result links can't carry a class, so their rule in `search.astro` sets it by hand. Adding weight or colour to make links stand out defeats the treatment: at `strong`'s weight an emphasised phrase and a link become indistinguishable.

`typography.css` sets `font-normal` on `.app-prose a` for this reason. `@tailwindcss/typography` defaults links to 500, so removing that override restores a weight nobody chose and nothing in the build warns you. Post titles in `Card.astro` are titles and stay at 600 – the 400 rule is for prose links only.

## No italics

No italic Geist face is loaded. Semantic emphasis (`em`, blockquotes) renders as browser-synthesised oblique, which is accepted. Decorative italics were removed rather than adding a face to carry them.

**When to use:** any new component or restyle.
