# Small details

The site's small details are a closed set of six – see "Small details are a closed set" in `docs/design-decisions.md`, with the options each rejected. The accent tint is built in "The accent at rest is a closed list" in `docs/patterns/colour.md`, and the full-size image in "Figures" in `docs/patterns/post-page.md`. The other four each need a technique of their own, below. Their rules live in `src/styles/global.css` outside any layer, as `.active-nav` does, so they outrank the utilities on the same element. Every rule that moves something sits behind `prefers-reduced-motion: no-preference`, and the scroll script also does nothing under reduced motion.

## The line of ink

**Problem:** under the pointer a solid line draws over a link's dashed underline. A `text-decoration` can't draw along its length, and replacing the dashes with background layers changes how they look at rest. A background drawn at the foot of a box lands where the box ends, and that depends on the box. An inline box ends one descent under the baseline, next to the dashes. An inline-block or a flex item ends at its own bottom edge, 2 to 7px below them, and a flex item in a column runs the line the full width of its row.

**Solution:** the line is a thin background (1px, and one device pixel more above 1x) on the inline box that carries the dashed underline. The rule keys on the links that take `--dashed-decoration`: `.link-underline`, `.title-underline`, `.app-prose a:not(.heading-link)` and Pagefind's result links (`#pagefind-search a.pagefind-ui__result-link`, named in `global.css` because Pagefind's markup can't take a class). It sits behind `@media (hover: hover) and (prefers-reduced-motion: no-preference)`.

The dashes are pinned to 1px: `link-underline` carries `decoration-1`, and Pagefind's rule in `search.astro` sets `text-decoration-thickness: 1px`. At `auto`, Chromium draws them at 0.1em, anti-aliased across two pixel rows (1.5px at 15px, about 1.75px at 17px), and no 1px line covers that band. Chromium also scales a dash's length with the rounded thickness, so the pin gives every size the short dashes of 12 to 14px text, about 3.5px with 1.5px gaps. Firefox draws them at 1px either way.

At rest the box takes `padding-bottom: 2px` and a `background-size` of `0 var(--ink-h)` at `background-position: 100% var(--ink-y)`, with `--ink-y: calc(100% - (round(0.295em, var(--ink-step)) - 3px))`. `--ink-step` is one device pixel at 1x, 1.25x, 1.5x, 2x and 3x: 1px, then `calc(1px / 1.25)`, `/ 1.5`, `/ 2` and `/ 3` from those `resolution` steps up. Between the steps it takes the step below, so at 175% scaling or 110% zoom it is only near one device pixel, and the line gets no extra height below 1.25x. An inline box takes the padding without moving anything. Its foot, `100%`, sits one descent plus the 2px padding under the baseline, and Chromium rounds the descent to a whole device pixel, so the rule takes off the descent rounded the same way. A 1px image at `calc(100% - X)` has its top 1px + X above the foot, so X = the rounded descent − 3px puts the line's top 4px under the baseline, where `underline-offset-4` puts the dashes' top. 0.295em is the descent of both Geist and Geist Mono, which set the typo-metrics flag, so every platform reads the same figure. A new face needs its own. Above 1x the line and the dashes snap to device pixels separately, so the line lands on the dashes or a device row below them, depending on where the baseline falls within the pixel. `--ink-h` is 1px at 1x and `1px + var(--ink-step)` from 1.25x up, and the extra device row sits above the line, so it covers the dashes in both cases. Browsers without `round()` (Chrome before 125) take `calc(100% - (0.295em - 3px))`, which follows the unrounded descent: measured in a Chromium that rounds it, that rule puts the line a row off the dashes at some baseline positions at every size.

The pass criterion is that, with the line drawn and the dashes still showing, no dash ink shows outside the line's rows. A line inside the dash band can leave part of the band showing beside it. Measured with the baseline stepped through a pixel in 1/32px steps, at every size from 12 to 32px, the dash ink left visible is 0 in Chromium launched at 1x, 1.25x, 2x and 3x, and in Firefox at 1x. Change the rule only with the dash ink left visible measured that way (the method is in `docs/patterns/browser-testing.md`). Three limits remain. At 1.5x a 1px dash spans one and a half device rows, and up to a quarter of its ink shows in the row the line only partly covers. Firefox at 2x snaps the decoration to whole CSS pixels and the line to device pixels. At some baseline positions the line misses one of the dash's two device rows, which leaves half the dash ink, and at 15, 18 and 32px it can miss both, which leaves all of it. Safari is unmeasured.

Hovered, the size runs to `100% var(--ink-h)` from the left over 300ms and the dashes fade after 120ms. Leaving runs it out to the right. A link and a span inside one share one transition list, `text-decoration-color, background-size` with the link adding `color` last, so one list of durations and one of delays serve both. Keyboard focus drops the padding and the background, on the link or the span inside it, so the outline keeps its box with no line in it. A title has no underline at rest, so its span takes `title-underline`, and the rule gives it `text-decoration-line: none` while hovered, which leaves it the line alone. Under reduced motion, `title-underline` shows the dashes while its link is hovered, and drops them while the link has keyboard focus, hovered or not. A Pagefind result link, a post's title or a section match, takes the same rule from its own `:hover`, and its dashes under reduced motion from Pagefind's own `:hover` underline.

Where the link is an inline-block, a block or a flex item, `link-underline` goes on an inline span inside it, or `title-underline` for a title, and the utility drops the span's underline while its link has keyboard focus, so the link needs no `group` for it. Where the link is a flex container, the text is a flex item, so `link-underline` goes on an inline span inside that item. `Tag.astro`, `EditPost.astro`, `WalkthroughLink.astro`, the chapter links in `Walkthrough.astro` and the Posts page's intro links take `link-underline` this way, and the titles in `Card.astro` and `PostDetails.astro` take `title-underline`. Astro keeps the whitespace between tags as a space everywhere except inside a `{…}` expression at the template's root, where it drops it (`@astrojs/compiler` 2.13.0). At a template's top level, keep it out from between the span and the link's tags: the page's Markdown twin there can put it inside the link text (`[Tags ](/tags)`). Where a link sits mid-sentence in a nested expression, as an answer's link does in `Questions.astro`, a space inside the link would carry its underline, so render the sentence from an array of the text before the link, the link with its text in `set:text`, and the text after it, since an array holds no template whitespace.

```astro
<a href={href} class="inline-block py-1 interactive">
  <span class="link-underline">{text}</span>
</a>
```

The anti-pattern is `link-underline` on a box that isn't inline – an `inline-block` link, a flex item or a block. Its line lands below the dashes, or across its whole row.

**When to use:** adding a dashed link, or changing the display of an element that carries one.

## The rule that draws

**Problem:** a labelled row's rule draws the first time the visitor scrolls to it. A border can't draw, and a scroll listener reads layout on every frame. A row already in view where the page lands would play on arrival, which moves something the visitor didn't ask for.

**Solution:** each ruled row carries a bare `data-rule` in its markup. `LedgerRow.astro` renders it on the homepage's Advisory, Cloud box, Featured and Recent posts rows, a post's Tags, Share and Source rows and the archive's months, and `Section.astro` unless `framed`. Rules that open or close a page stay still: the Build Notes row (`draw={false}`), the pagination's, the one above the previous and next posts and the footer's. So do the rules between the rows of a block, such as the questions in `Questions.astro`: the block's own rule above draws for it.

```astro
<LedgerRow as="section" id="featured" label="Featured" class="py-6">
```

`src/scripts/rule-draw.ts`, loaded beside `theme.ts` in `Layout.astro`, holds each row's state in that attribute. A row in view where the page lands, or above it, becomes `seen`, and every other becomes `pending`, watched by one `IntersectionObserver` (`rootMargin: "0px 0px -8% 0px"`). Where the page lands is the router's saved scroll position on a reload or Back, or the `#hash` target, since on a reload or a `#hash` load `scroll-behavior: smooth` is still carrying the page there when the script runs. On entry a row becomes `run`, and a delegated `animationend` for `rule-draw` makes it `seen`. The state is also the guard that makes a second init a no-op.

The CSS, behind `screen and (prefers-reduced-motion: no-preference)`, holds the border transparent while a row is `pending` or `run`, and draws a `::before` at `top: -1px` with `scale` from `0 1` to `1 1` over 400ms, in `--accent` to 45% and then to `--border`, which is also its colour should the animation not run. The row's direct `.label-caps` child holds the accent to 35%. A printed page, a change to reduced motion and a page without JavaScript all show every rule at rest.

The phone's menu plays the same keyframes in CSS alone, below 640px: while `#menu-items` isn't `.hidden` its border stays transparent for 400ms as its `::before` draws, and each `li` rises 6px over 280ms, 40ms after the one above, to a fourth. `hidden` toggles `display`, so it plays on every open. The menu has no `data-rule`, so the script ignores its `animationend`.

Anti-patterns:

- Judging which rows are in view from the scroll position when the script runs, which plays rows on a reload or a `#hash` load as the page settles
- A ruled row without `data-rule`, which stays still while the rows round it draw

**When to use:** adding a ledger row ruled above, a `Section` or any other ruled block in the column.

## The struck price

**Problem:** on `/cloud-box-setup` a visitor on an introducer's link sees the regular price struck through beside their own, and the strike draws the first time they scroll to it. A `text-decoration` can't draw along its length. A line drawn as a box has to sit where the browser's strikethrough sits and be as thick, or the price jumps when the drawn line gives way to the real one, and each browser places and sizes a strikethrough its own way.

**Solution:** the price line (`p[data-price-strike]` in `cloud-box-setup.astro`) holds the regular price in an `s`, then the visitor's price and "+ VAT", each a `.price-now`. At rest the `s` strikes the price itself. The page's script holds the line's state in the attribute, as `rule-draw.ts` does for a row:

- `pending` – the regular price stands unstruck in the text colour, and the `.price-now` parts are transparent
- `run` – set when an `IntersectionObserver` sees the whole line in view (`threshold: 1`, with no margin: `pending` hides the visitor's own price, so a line in full view always runs). After 500ms a line draws through the price over 400ms, in the accent to 45% and then the price's grey, as the price itself falls back to that grey. The visitor's price and "+ VAT" then rise 6px and fade in over 280ms, starting 820ms and 860ms after `run`
- `seen` – set on the `animationend` of the last rise. No rule keys on it, so the price is back at rest

It borrows the drawn rule's 400ms and accent-to-grey and the phone menu's `menu-rise` keyframes. The drawn line is the browser's own strikethrough: the `s` drops its decoration and its `::after` lays a run of non-breaking spaces over the price in the same font, struck through, which the `price-strike` keyframes reveal from the left with a `clip-path`. The line therefore lands on the pixels the `s` strikes at rest. The `::after` runs 1px past the price and the clip path stops on the price's edge, since the box's own clip snaps to a whole pixel where the `s` ends its line part-way through one. In Chromium at 1x, 2x and 3x between 390 and 1440 wide, the last frame of `run` and the first of `seen` differ by at most one colour level on a few pixels, and the played price matches a load under reduced motion exactly.

It stays at rest under reduced motion, and where the price line is in view where the page lands, or above it (`landingY()`, as for a row's rule): a load at `#price-h`, or a reload or Back at or below the price. The rules sit behind `screen and (prefers-reduced-motion: no-preference)`, so a printed page and a change to reduced motion show the plain strikethrough. Without JavaScript the price line never leaves its template, and the visitor reads the regular price alone.

Anti-patterns:

- A drawn line placed by measurement (`top: 53%`, a height in `em`). It matches one browser at one size
- Leaving the line in `run` once it has played. The drawn line then stands in for the strikethrough for the rest of the visit

**When to use:** changing the setup page's price line or its strike. The detail is limited to that line: a second struck price is a design call, recorded in `docs/design-decisions.md` first.

## The icon's turn

**Problem:** an icon inside a control answers the pointer, while "One interaction behaviour" holds that no control moves. A `group-hover:` step reaches a disabled `LinkButton` too: it is a `span` resting on `text-foreground/45`, and it still carries `group`.

**Solution:** the icon moves and the control's box doesn't. The rules sit behind `@media (hover: hover)` on the shared 150ms, keyed on `a:hover`, so a disabled `LinkButton` doesn't answer. `icon-step-forward` on an arrow steps it `3px` while its link is hovered, and `icon-step-back` `-3px`: the arrows after "All posts" and "Next", and before "Prev". `icon-tilt` turns a profile or share icon `6deg`. The theme toggle's moon turns `-16deg` in the light theme and its sun `45deg` in the dark, one notch, so it ends looking as it started, on the icons' own `transition-[scale,rotate]`. The burger doesn't move. Nor does the arrow in "Steal this post →", which sits mid-sentence, where a 3px step closes the space after it, or the triangle in the walkthrough's play control, whose fill steps instead.

An icon link is `icon-link`, 44 by 44 below 640px and 32 by 32 from it, with its word as its name and its `title` as the tooltip:

```astro
<a {href} title={linkTitle} class="icon-link">
  <Icon class="icon-tilt size-5" aria-hidden="true" />
  <span class="sr-only">{name}</span>
</a>
```

`ShareLinks.astro` reads its icons from `SHARE_LINKS` in `src/constants.ts`, and `Socials.astro` reads `SOCIALS` there and adds the RSS link and its icon itself. Their lists are `icon-links`, so the icons sit 24px apart and the first icon's box starts on the column's edge.

An icon button that toggles something keeps one name in both states, its word in the `sr-only` span, and carries the state in an attribute its script sets: `aria-expanded` on the burger, and `aria-pressed` on the theme toggle, which `reflectPreference()` in `src/scripts/theme.ts` sets ("true" in the dark theme). Its `title`, where it has one, matches the name.

Anti-patterns:

- A control that moves – a rotate or translate on the link or button itself
- An icon link or its list written out (`inline-flex size-11 items-center justify-center interactive sm:size-8`, `-mx-3 flex flex-wrap sm:-mx-1.5 sm:gap-x-3`) in place of `icon-link` and `icon-links`. A change to the target size or the spacing then misses that copy
- A step keyed on `group-hover:`, which moves the arrow of a disabled `LinkButton`
- An icon component with no `aria-hidden="true"`. Astro renders an imported SVG with no role or name, so it reads as an unnamed image beside the control's word
- A toggle whose name changes with its state ("Switch to dark theme" and "Switch to light theme", or "Menu" and "Close"). The name then lives in the script, and whether a screen reader announces a name change on a focused button varies by screen reader

**When to use:** adding an icon inside a control, a profile or share link or a toggle button.
