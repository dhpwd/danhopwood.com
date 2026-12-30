# Post page composition

`PostDetails.astro` renders a post's title block, the article and everything after it. The prose styles are `.app-prose` in `src/styles/typography.css`, which the About page shares. The calls behind this page are in `docs/design-decisions.md`.

## Title block

The date line sits above the title, as the mono accent line does on every page: `<Datetime tone="eyebrow" />`, then the `h1` in `title-page`, with the same gap and top padding as `Main.astro`'s title block – see "The title block" in `docs/patterns/page-layout.md`. The date reads `21 Nov 2026`, or `Updated 8 Aug 2026` once `modDatetime` is later than `pubDatetime`.

## Reading measure

**Problem:** at the column's full 736px, body text runs about 92 characters a line, well past a comfortable measure. Raising the size to fill the column still leaves 18px at about 82.

**Solution:** `.app-prose` sets body text at 1.0625rem (17px) on `line-height: calc(28 / 17)`, a 28px line, so every line box and every paragraph's height is a whole number of pixels. Its direct `p`, `ul`, `ol`, `h2` to `h6`, `blockquote` and `details` take `max-w-measure` (38rem, 608px), which comes to about 68 characters a line. Figures, tables, code blocks and a paragraph holding an image keep the full column, so a screenshot or a table is as wide as the page allows. `h2` is 1.5rem at 1.25 and `h3` 1.25rem at 1.3.

The rule takes direct children only (`> :where(…)`), so text nested in a table cell or a `blockquote` keeps the width of its container.

A list's text starts 1.625em in, with each marker inside the column, from the `list-indent` utility – see `docs/patterns/lists.md`.

## Tables

**Problem:** a three-column table at 390 leaves each column about 120px, and a sideways-scrolling table hides its first column, which is usually the one that names the row.

**Solution:** tables are ruled rows with no outer box and no vertical rules: column headings in `label-caps` at 75% over a rule in the text colour at 60%, rows ruled in `--border`, text at `text-small` (15px). On a narrow screen the table takes the `table-stacked` utility in `global.css`: each row becomes a block, the heading row is visually hidden (`sr-only`), and each cell after the first prints its column heading above it from `data-label`, through `content: attr(data-label)`.

The column count sets the width at which that happens. `typography.css` applies `table-stacked` below 40rem to a table with a third column (`:has(:is(th, td):nth-child(3))`), and below 22rem to every table, so a two-column table stays a table on most phones. Both widths are in rem, so a reader whose browser default font size is larger gets the blocks sooner. The count is read in CSS rather than set as an attribute by `rehypeTableLabels.ts`, because an edit inside that plugin doesn't reach posts already in Astro's content store – see "Stale content from Astro's content store" in `docs/patterns/astro-build.md`.

Below 40rem a link or inline code in any table can break anywhere (`wrap-anywhere`), so a long path or URL wraps inside its cell. With `wrap-break-word`, which both take elsewhere, it holds its column open and the page scrolls sideways.

`src/utils/rehypeTableLabels.ts`, registered in `markdown.rehypePlugins`, sets that `data-label` on every body cell from the heading above it. It also sets the ARIA table roles (`table`, `rowgroup`, `row`, `columnheader`, `cell`) on every table element, because a browser drops a table's semantics once its rows and cells are `display: block`, and a screen reader then reads the cells without their rows and columns. Setting both at build means the labels are there before any script runs, and without JavaScript at all.

**When to use:** changing the table styles, or writing a table into a post. A table needs a heading row for its cells to be labelled on a phone.

## Code blocks

**Problem:** a file to copy, such as a skill or an output style, has lines of several hundred characters. In a block that scrolls sideways a phone shows about 38 of them, so the reader can't read the file before copying it. A command or a file tree is the opposite case: it breaks when it wraps.

**Solution:** the fence's language decides. `typography.css` wraps a block fenced as `markdown` (`pre[data-language="markdown"]`), and every other block, one with no language included, scrolls sideways inside itself (`wrap: false` in `astro.config.ts`). `transformerListLines` in `src/utils/transformers/listLines.js` gives each line that starts with `- ` the class `list-line`, and the CSS hangs its wrapped lines two characters in, under the text. An indented bullet gets no hang.

The wrapping is CSS alone, so the text Copy writes (the `code` element's `innerText`) has no line break the source lacks. After a change here, compare that text for every block with the previous build's.

**When to use:** adding a code block to a post, or changing how one wraps.

## Figures

An image keeps its 1px border and radius and fills the column. An image narrower than the column shows at its own width on the column's left edge, under the text, rather than centred. A caption sits 0.75rem under its image, from the image's left edge, in `text-sm` at 75%, and wraps at the image's width or the reading measure, whichever is narrower. The figure takes its image's width (`w-fit`) and the caption sets `contain: inline-size`, so a long caption can't widen the figure past a narrow image. A figure has 2.25rem above and below. Captions are written as described in `docs/patterns/images.md`.

In the dark theme `.app-prose img` takes `filter: brightness(0.88)`, which brings an image's white down to about the text colour, so a screenshot is never the brightest thing on the page. The filter is the `dark-dim` utility in `global.css`, which an image outside a post takes too (the setup page's stills).

A coded diagram is a figure at the full column with the same caption style, and takes no dim and no dialog – see `docs/patterns/diagrams.md`.

`ImageZoom.astro`, rendered once after `<main>`, opens a post's image at full size. On each page load, full or client-side, every `#article img` becomes a button (`tabindex="0"`, `role="button"`) that opens a native `<dialog>` on a click, Enter or Space. The dialog fills the screen on the theme's ground and holds the image in a scrolling container, so a larger image starts at its top left and pans. It shows the image at `max(natural / 2, min(natural, 1.5 × shown))` CSS pixels wide: a screenshot is saved at twice its on-screen size, so half its pixel width shows its text at the size it was captured, and never less than one and a half times what the page shows. The dialog sits outside `.app-prose`, so its image is unfiltered. Escape, "Close" and a click beside the image close it, and a click on the image doesn't, because a phone pans by dragging it. The browser returns focus to the image on close. The dialog fades in over the shared 150ms, and not at all under reduced motion.

The image itself is the button, rather than a `<button>` wrapped round it, because a wrapper changes the prose margins round every image.

Every markdown image carries `sizes="(min-width: 48rem) 46rem, calc(100vw - 2rem)"`, set by `src/utils/rehypeImageSizes.ts` in `markdown.rehypePlugins`, so the browser picks the smallest `srcset` width that fills the column at the screen's pixel density, not one sized for the whole viewport. The values mirror `max-w-app` and `app-layout`'s gutters by hand, and a change to either updates the plugin. They are in rem, like the column, so a reader whose browser default font size is larger gets a file sized for their wider column. Astro caps an image's `srcset` at its natural width, so an image narrower than the column can't over-fetch either. The dialog loads the image's `src`, the natural-width file, not the `srcset` pick, so the first open of an image's dialog downloads that file, and the image shows once it arrives.

## After the article

**The newsletter signup is the first visible element after `<Content />`, above the first rule.** It is the primary call to action, so it comes before the rows below it.

**Then three ledger rows, each ruled above, with `h2` labels in `label-caps` at 75%:** Tags, Share and Source. Each tag is a dashed text link, and each share link an icon with its word as its name for screen readers – see "The icon's turn" in `docs/patterns/small-details.md`. `EditPost.astro` renders the Source row whole, so a post with `hideEditPost` shows no empty label. Then "Previous post" and "Next post" in a two-column grid, each a `label-caps` label over the post's title at weight 500.

**A share link's `name` is the Plausible event's `platform` value.** `ShareLink.label` in `src/constants.ts` is the link's name for screen readers where the two differ: "Mail" is named "Email" and is still sent as `Mail`. Changing a `name` breaks the per-platform breakdown – see `docs/external-services.md`.

**There is no back-to-top button.** The fixed reading progress bar at the top of the article covers the same need. `BackToTopButton.astro` is left over from the theme and is wired to nothing.

**`addHeadingLinks()` is scoped to `#article`.** Broadening the selector puts anchor links on headings outside the article body, such as the newsletter card and the row labels.

**A heading anchor carries its own name, and its heading is named by its text alone.** A heading's name is built from its content, which includes the name of any link inside it, so a name on the anchor alone becomes part of the heading's name. `addHeadingLinks()` moves the heading's content into a span with the id `{heading id}-Text` and sets the heading's `aria-labelledby` to it, then gives the anchor `aria-label` "Link to section: {heading text}". The heading reads "The team" and its anchor "Link to section: The team". The "#" inside the anchor stays `aria-hidden`.

**The Copy result is announced from one status region after the article, not by the button.** `attachCopyButtons()` gives each code block a Copy button whose label reads "Copied" or "Copy failed" and returns to "Copy" after 700ms or 1500ms. `copyCode()` also writes the result into the `sr-only` `role="status"` paragraph (`data-copy-status`) rendered directly after `</article>`. The one region serves every code block on the page, and it sits outside `#article` and every `data-pagefind-body`, so neither the Markdown twin nor the search index holds it. A live region on the button would also announce the reset to "Copy", and a control used as a live region is announced inconsistently – the general rule is "Status messages" in `docs/patterns/interaction.md`. The region empties on its own timer 3000ms after the result is written, not at the label's reset: emptying a region can cut its speech off in VoiceOver, and at 700ms the result may not have been read. Left full, it would keep a stale "Copied" in the reading order. A new result cancels the pending empty. `copyCode()` also empties the region before each copy, so a repeat of the same result can be announced again, but the result follows that clear within moments, so a second copy inside the 3000ms may not be announced in every browser and screen reader. The visible label is still the button's name, so a screen reader that speaks a focused button's name change can read the reset too.

**Only the title, article and tags are indexed.** `data-pagefind-body` sits on the `<h1>`, `<article>` and the tag list, not on `<main>` or the rows round them, so the row labels stay out. Anything rendered on every post – the date line, the newsletter card, the share and edit links, the post navigation – would otherwise be indexed with each post, and a search for its text would match them all. A new element on the post page stays out of search unless it gets the attribute. Pagefind ignores CSS, so a `hidden` element inside a body element is indexed.

Anti-patterns:

- Icons for a post's tags, which stay words
- A margin that pulls the first share icon back past the content column towards its label, like the theme's `md:-ml-2`. The ledger aligns the row, and `icon-links`' negative margin only takes back the icon link's own padding, so the first icon's box starts on the content column's edge
- A margin on a card or row to space a list, in place of `gap` on the list
- An `aria-label` on the heading anchor with no `aria-labelledby` on the heading. The heading's name then carries the anchor's label after its own text, so a screen reader's headings list, which is how a screen-reader user skims a post, reads every heading twice
- `aria-live` on the Copy button. It announces the label's reset to "Copy" as well as the result, and a control used as a live region is announced inconsistently

**When to use:** changing a post's title block, body, tables, code blocks, figures or what follows the article.
