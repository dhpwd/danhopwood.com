# Page layout

The calls behind these rules, and the options they rejected, are in `docs/design-decisions.md`.

## The title block

**Problem:** every page opens with a title, and a page that composes its own opening drifts from the rest – a breadcrumb on one, a description line on another, a different gap above the title on a third.

**Solution:** one title block on the list pages, posts, the About page and `/404`: an optional `eyebrow` line, then the `h1` in `title-page`, 0.75rem apart, with 2.25rem above (3.5rem from 640px). `Main.astro` renders it from `pageTitle`, `eyebrow` and an `intro` slot for one line under the title, which the Posts page uses for its Tags and Archives links and `/404` for its link home. `titleTransition` names the title's view transition, so a tag's title morphs from the tag link that led to it. On these pages the eyebrow holds data or a label, never copy: a count ("n posts", "Tag · n posts"), a code ("404") or a post's date line. `PostDetails.astro` keeps the same block by hand, with `<Datetime tone="eyebrow" />` above the title, and `AboutLayout.astro`'s `main` takes the same top padding.

The About page puts the homepage's portrait in its title block. Below 48rem it is a 64px tile at the right end of the title's row, centred on the title. From 48rem it is a 112px tile on the column's right edge, positioned out of the flow so it moves no text, with its top level with the top of the title's capitals. It switches at 48rem rather than the site's usual 40rem because that is where the margin beside the reading measure is first wide enough to hold it. Its utilities take off the margin, the border and the dark-theme dim that `.app-prose img` sets, since the homepage's portrait has none of them.

Two openings keep the accent line above the title but are composed on their own terms. The homepage's first screen puts its tagline in the eyebrow and sets the headline in `title-hero` – see "The homepage's first screen" in `docs/design-decisions.md`. `PageIntro.astro`, which opens a page built from the setup page's parts, keeps that page's spacing, with the eyebrow and title 1.25rem apart, and adds an opening paragraph on the reading measure. Its `note` slot sits under that paragraph, for a note that belongs to the title block: the setup page puts `IntroducedNote` there.

Anti-patterns:

- A breadcrumb, which is a second kind of mono line above a title
- A description line under the title that restates it ("All the tags used in posts.")

**When to use:** any new page or layout.

## View-transition names

**Problem:** a title morphs between two pages only when both ends compute the same `view-transition-name`. When they differ, the morph stops and nothing reports it: lint, the typecheck and the build all pass. When two elements on one page share a name, Chrome aborts the whole transition (`InvalidStateError`).

**Solution:** `src/utils/transitionNames.ts` holds one function per kind of thing named, each with its own prefix, and both ends pass its result to `transition:name`.

- `postTransitionName(id)` names a post's title, in `Card.astro` and `PostDetails.astro`. It takes the post's collection `id`, which is unique, so two posts with similar titles can't share a name
- `tagTransitionName(tag)` takes a tag's slug. It names the links in `Tag.astro`, and the tag page passes it to `Main.astro` as `titleTransition`

A new kind of thing gets its own function and prefix there.

`Card.astro` also sets `transition:animate="initial"`, so Astro writes only the name rule into the head (about 130 bytes a card) and the browser's own cross-fade runs on Back. Without it, each card adds Astro's `fade` (about 2.4KB of CSS) and its Back animation changes. Tag links keep Astro's `fade`.

Anti-patterns:

- A name written at the call site, which can drift from its other end
- `viewTransitionName` in a `style` prop. Astro escapes a `transition:name` but not a `style`, so a name holding `'`, `:` or `"` is invalid there and computes to `none`

**When to use:** naming any element for a view transition.

## The ledger

**Problem:** the site has many labelled lists – the homepage's rows, the post lists, the archive's months, the rows after a post. Set as sections under full-width label headings, each list's text runs the full column, and each page ends up styling its list its own way.

**Solution:** the `ledger` utility in `global.css`. One column on a phone, with the label above its content. From 640px, two columns, `8.5rem minmax(0, 1fr)`, with the label on the left and its content beside it, 2rem apart and aligned on their first baselines. An `inline-block` takes its baseline from its last line, so a link that can wrap at the top of a row's content (a card's title) is `block w-fit`, or the label lines up with its last line. Not `inline-flex`: it takes the first baseline too, but only a wrapped title loses the 1px the line box adds below it, so one-line and wrapped titles end up spaced differently. A labelled row ruled above is `LedgerRow.astro`. It renders the `ledger` element with `border-t border-border`, its `label` as the first child in `label-caps text-foreground/75`, and the row's content from its slot. The label is an `h2`, or an `h3` with `level={3}` (the months under a year on `/archives`). `as="section"` renders a `section` in place of the `div`, and any other attribute, such as an `id`, passes through to it. The row carries a bare `data-rule`, so the rule draws as the visitor scrolls to it – see "The rule that draws" in `docs/patterns/small-details.md` – and `draw={false}` leaves it off a row that opens a page. The label stays a direct child of the row, which the drawn rule's label animation keys on. Padding comes from the caller's `class`, since it differs from row to row. Lists inside a row space their items with `gap`, never a margin on the item.

```astro
<LedgerRow as="section" id="recent-posts" label="Recent posts" class="py-6">
  <ul class="flex flex-col gap-7">…</ul>
</LedgerRow>
```

`<Card aside />` makes a post card a ledger row of its own: the date line in the label column, with one item a line, and above the title on a phone. It has no rule, so it is a plain `ledger`. A card in a list that already has a label puts the date above the title instead. `NewsletterSignup variant="row"`, `ShareLinks.astro` and `EditPost.astro` each render their own row through `LedgerRow`.

The anti-pattern is a ruled row written out (`ledger border-t border-border` with its own label and `data-rule`). A change to the row's rule, label or drawn line misses that copy.

Prose and long lines take `max-w-measure` (38rem), the reading measure – see "Reading measure" in `docs/patterns/post-page.md`.

**When to use:** any labelled list or group of rows.

## Page parts

**Problem:** a page that is neither a list nor a post – an offer or a form – composes its own sections, cards and lists. Written inline, its classes become page constants that the next such page copies and changes.

**Solution:** build it from the parts `/cloud-box-setup` is made of, in `src/components/`: `PageIntro`, `Section`, `Panel`, `Detail`, `MarkedList`, `Questions` (a list of questions, each opening its answer on a tap), `Testimonials` (what customers have said, as pull quotes – see "A customer's words are a pull quote" in `docs/design-decisions.md`), `Field` and `Button`, and the setup page's own `Walkthrough` (its video, which rests as a drawing of the server and three moments and plays in the browser's own player, with a row of chapters), `WalkthroughLink` (a link from the copy to a moment in that video) and `IntroducedNote` (what only a visitor on an introducer's link reads in the first screen, held in a `<template>` and put in place before the first paint – see "A script that runs before the first paint" in `docs/patterns/client-scripts.md`). Each uses the shared styles by name, so the page needs no class constants of its own. `Panel` renders its label as an `h3`. `labelAs="p"` makes it a paragraph where the card isn't under a section's heading, as the note in the title block isn't. `Section` takes `titleHidden` where its content needs no visible heading: the `h2` is then `sr-only`, so it still labels the section for screen readers and the Markdown twin. A part that a new page needs and the set lacks joins `src/components/` rather than the page. A diagram on such a page is a component from `src/components/diagrams/` placed inside a part, as the setup page's three are: `LaptopShut` inside `Walkthrough`, and `ServerSessions` and the chart of merged PRs, `PrPaceChart`, each inside a `Section` – see "A diagram on a page that isn't a post" in `docs/patterns/diagrams.md`.

**When to use:** building a new page that isn't a list or a post.
