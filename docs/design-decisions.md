# Design decisions

The design calls already settled, each with the options it rejected. Read this before proposing a visual, layout, colour or motion change. A proposal that reopens a call here needs a reason the entry doesn't already answer. How each call is built lives in the pattern files under `docs/patterns/` that the pattern index in `CLAUDE.md` routes to.

## The accent is brick

`#a13124` in light theme (`oklch(0.48 0.15 30)`) and `#e6867a` in dark (`oklch(0.72 0.12 28)`). Both clear WCAG AA as text on their ground and as the ground for a `text-background` label, at about 6.9:1.

The dark value stays redder than Anthropic's coral `#D97757`, which sits about 11° of hue away. If the dark value is tuned, keep it on the red side of that gap.

Rejected:

- Teal `#0f766e` – about 3° of hue from Fidero's accent, so the two sites read as one
- Iris `#4a44b3` – the most common colour in software products
- Plum `#842d5c` – the close second, but pink in the dark theme
- Ochre `#865901` – reads as brown in small text at AA contrast on white

## The dark ground is a warm near-black

`#1b1614` for the page, `#2c2522` for surfaces and `#3c3532` for borders, so the dark theme carries the accent's warmth.

Rejected: neutral `#1a1a1a`, which has nothing of the site's own in it.

## The accent at rest is a closed list

At rest, the accent appears only on the mono line above a page's title (the `eyebrow`), the one filled action, prose marks (list markers and the blockquote rule), the active nav item, the current chapter's time while the setup page's walkthrough plays (the active nav item's counterpart), the week chosen on the setup page's chart of merged PRs (the same counterpart – see "A chart is a diagram with one switch") and the reading progress bar. A drawn diagram's level labels take it too – see "A diagram is ink, with the accent on its level labels". Hover, press and focus use it on every control, except that text fields focus in the text colour. A row's rule and label take it for under 400ms as the visitor scrolls to the row, and so does the line that strikes the setup page's regular price, which is motion, not rest – see "Small details are a closed set".

Rejected: frames, link titles and search result titles in the accent. Each reads as an error or a warning in a red.

## Text fields focus in the text colour

A focused field takes a `--foreground` border and ring. The accent stays on the action.

Rejected: an accent focus, which reads as a validation error round a field.

## The setup page's video opens under a drawing of the server

The walkthrough on `/cloud-box-setup` sits under the title block as a drawing of one always-on server over three moments, drawn in the page, with an ink play control and a row of chapters. The server runs across the top with one session, a build job whose state moves on. Under it the laptop and the phone are open or off: the laptop open as the job starts, both off while it carries on, both open on where it has got to. A line joins the server to each open device, and an open screen is drawn in the diagram's ink, not a screenshot. At the full column the story plays once on load – see "Motion answers the visitor". Pressing play swaps the drawing for the full recording in the browser's own player, which widens past the column from 72rem. Play, a chapter or a link from the copy starts the video, and a click on the drawing does nothing. `Walkthrough.astro` builds it, with the drawing in `LaptopShut.astro`.

Rejected:

- Two stills of the laptop's and the phone's windows. With no server in the picture it reads as the phone steering the laptop
- The stills as thumbnails inside the drawing, where no word can be read
- The drawing as a click target. A drawing isn't a video's poster, and a click that selects a caption shouldn't start the video
- A project's name as the session's label, which on a drawn screen reads as a website shown on that screen
- The motion when stacked, where its parts would fade in on scroll and need a script
- The take as one still frame, which brings the desktop's wallpaper and window chrome onto the page
- A third-party player, each of which brings its own loading state
- A play control filled with the accent, a second filled accent action
- A custom player

## An offer page's questions open on a tap

A ruled list of questions, each at the body size in the heading weight on the 1.3 line height `title-item` gives headings, with its answer opening on a tap through the browser's own `<details>`. The questions wrap with `text-wrap: pretty` rather than the site's `balance`, since in a left-aligned list of longer questions balance breaks a line early for no visible reason, where pretty fills each line and still avoids a lone last word. All are closed on arrival, and several can be open at once. A mono `+` marks a closed question and a `−` an open one, swapped with no animation. The answers stay in the page's HTML for screen readers, agents and the Markdown twin. `Questions.astro` builds it.

Rejected:

- Every answer open under its question, which takes too much of a phone's height on a list this long
- A scripted accordion, where the native element needs no script
- A chevron that turns, which adds a motion to the closed set of small details
- The `Detail` part, whose label is uppercase mono and unreadable at a question's length
- A `FAQPage` node in the JSON-LD graph, which nobody has asked for

## A customer's words are a pull quote

On `/cloud-box-setup` each customer's words sit behind the accent rule the site's posts give a quotation, without the opacity a post's blockquote adds, at the size of the page's opening paragraph, with the person's name and role under them and a photo beside the name where there is one. The quotes stand directly before "Price". The section has no visible heading: its title is kept for screen readers and the Markdown twin. With no rows in `src/data/cloud-box-testimonials.ts` the part renders nothing, so no rule or gap shows. `Testimonials.astro` builds it.

Rejected:

- Ledger rows, with the person in the label column and the quote beside it. The 8.5rem column cramps a name and role, and one row under a heading reads as a table with a single row
- Bordered cards, a second boxed block competing with the closing form's frame, whose columns come out uneven when quotes differ in length
- A visible heading over a single quote
- A `Review` node in the JSON-LD graph, which nobody has asked for

## The setup page states one price, and tells an introduced visitor at the top

The Price section of `/cloud-box-setup` opens on one figure: the price in `title-page` at the heading weight, with "+ VAT" beside it in grey, then its paragraphs and four details. A visitor on an introducer's link reads a note under the opening paragraph, in the ink frame the "After" card uses, that says who sent them, what they save and what the introducer gets, with a link to the price. Their Price section shows the regular price struck through and their own beside it, under a "Your price" label – see "Small details are a closed set". A visitor with no such link reads nothing about introductions beyond the form's optional field. The site keeps no list of introducers: the name shown is read from the link, as a first name and the surname's initial.

Rejected:

- The introducer's line as a paragraph inside the Price section, most of the way down the page, where it is easy to miss
- One bold sentence at the top, with the line framed above a two-row table of prices
- A labelled row above the title, with the table kept
- A frame or a tint in the accent, which reads as a warning
- The price as a mono figure near the body's size, which reads as weak once it stands alone
- A passage that tells every visitor about introductions
- A list of introducers in the page's data, which needs a deploy for each one and puts each name in the page's source

## Titles are Geist at 600

Page, post and card titles and in-post headings are Geist at 600 on the shared scale. Geist Mono stays on the site name, labels, the eyebrow, dates and metadata.

Rejected: mono headings throughout. Mono runs about a fifth wider, so a long title has to drop a size at 390 to wrap as well.

## Share-card titles are Geist

The title on the site card and each post card is Geist at 600, matching the page titles. The cards' other text keeps its own faces and sizes.

Rejected: Geist Mono 700 titles, which left the cards the one place a title stayed mono.

## One interaction behaviour

Every control moves one colour step on hover and one more on press, on 150ms with a decelerating curve. Filled buttons also settle 1px on press. An icon inside a control may turn or step under the pointer while the control itself never moves: an arrow steps 3px, a profile or share icon tilts and the theme toggle's icon turns one notch. Reduced motion keeps the colour steps and drops the settle and the icon's movement.

Rejected:

- A hover that rotates or lifts the control
- An opacity fade, which lowers contrast where a step raises it
- A press that only settles, which leaves no press under reduced motion

## Selected text and search matches sit on the accent tint

Selected text, Pagefind's search matches and the phone tap flash share one tint, the accent at 20%, with the text in the text colour, well clear of AA in both themes.

Rejected: a solid accent selection. With `bg-accent/75` and `text-background` it measured 4.07:1 in light theme and 4.34:1 in dark, under AA, and reads as an error highlight.

## A search from the URL shows one loading row

While `/search?q=…` loads its first results, the page shows the count, the results that have arrived in order and one grey row. The footer, "Load more results" and every result after that row stay hidden until the first results have loaded, for 5s at most, so nothing on screen moves. If a result fails to load, the ones after it wait out the 5s. A search typed into the field keeps Pagefind's own five loading rows, with the footer showing. `search.astro` builds it.

Rejected:

- Five grey rows with only the footer hidden. Each row is replaced by a taller result, which is most of the shift
- A fixed height for a loading row, since the results of `/search?q=claude` run from 155 to 320px tall at 1440
- Starting the footer below the screen while results load, which adds a shift to a search with one result or none
- Keeping the footer off the first screen on every visit, which changes `/search` with no query

## A file to copy wraps

A code block that holds a file to copy, fenced as `markdown`, wraps at the block's width, and a bullet's wrapped lines hang under its text. The reader can then read all of it before copying, at any width. Every other block keeps scrolling sideways, since a command or a file tree breaks when it wraps.

Known cost: height. The longest file on the site is 3343px tall at 390, where scrolling sideways it was 691px.

Rejected: a height-capped block with its own scroll, which stops mid-sentence and hides how much is left.

## Code blocks keep the vitesse themes

`vitesse-light` and `vitesse-dark`, set in `astro.config.ts`. On the warm dark ground, `vitesse-dark`'s `#121212` reads as an inset well.

Rejected: warming the code ground, which needs `!important` over shiki's inline styles.

## The homepage's first screen

A mono accent line, the headline, the rest of its sentence and a short paragraph, with the portrait beside them as a rounded tile. Below a rule, Build Notes, advisory and the cloud box setup sit as three ledger rows. At 390 the portrait is a small tile on a row with the mono line, and the headline, the signup and the advisory line fit one screen. The post lists follow.

Rejected: a type-led composition with the portrait as a byline and the boxed signup, which at 1440 ends the first screen on the "Featured" label with no post in view.

## The homepage's headline is its h1

"Building Fidero entirely with AI agents" is the page's only `h1`, with the rest of the sentence directly under it, so the two read as one.

Rejected: a visually hidden name as the `h1`, which leaves the page's largest line outside the heading outline.

## The About page has the portrait beside its title and three bold leads

The homepage's portrait sits at the right end of the title's row on a phone, and from 48rem as a larger tile in the margin beside the text. The lines that introduce the reading suggestions, the advisory work and the experience paragraph are bold, so each can be found on a skim.

Rejected: the portrait alone, which leaves the experience paragraph hard to find.

## One layout for every labelled list: the ledger

A mono label in an 8.5rem left column with its content beside it, and above it on a phone. The homepage's rows, the post lists, the archive's months and the rows after a post all use it. On a post list the date sits in the label column. Everywhere else the date is a line above the title, as on the post page.

Rejected:

- Sections under label headings at the full column, which leaves a description at about 92 characters a line
- Restyling each page's list on its own
- The date under the title

## The Posts and tag pages show ten posts a page

Ten takes the first page of `/posts` past the posts the homepage already shows, so a reader who follows "All posts" finds more to read there. The homepage's own list stays at four.

Rejected:

- Four a page, the theme's default, which only repeats the homepage's posts
- Every post on one page, which nearly repeats the archive

## Every title block is a mono accent line, then the title

On a list page the line holds its count or label ("n posts", "Tag · n posts", "n tags", "404"), and on a post its date. Counts are data and labels, so they need no copy. The homepage's line is its tagline. There is no breadcrumb and no stock description line under the title.

Rejected: a breadcrumb, which is a second kind of mono line above a title on a site two levels deep.

## The header is three words and the theme toggle

Posts, About and Search, then the toggle. Tags and Archives are reached from the Posts page, and Posts is the active item on both. On a phone the links sit behind a burger as a plain list. The burger is named "Menu" for screen readers when open and closed, with `aria-expanded` for the state, and turns to a cross while the menu is open. It is a taste call made on renders. The theme toggle is named "Dark theme" for screen readers in both themes, with `aria-pressed` for the state and its icons hidden. A new destination joins the `NAV` list in `Header.astro`, whose `sections` say which paths make it the active item.

Only a click on the toggle stores the theme, and a stored theme holds when the system's colour scheme changes. A visitor who never clicks follows the system, live and on every visit, and nothing is stored for them. A visitor who has clicked can't go back to following the system short of clearing site data.

Rejected:

- Five destinations in the header, and icons for them. As words they read as a blog theme's navigation and leave no room for another at 390
- A second header row of links on a phone, which takes about 44px from the homepage's first screen
- The three links shown in the phone's header in place of a button. On the header's row they leave 8px between them at 375 wide, and on a row of their own they put the advisory link below the first screen at 390 by 844
- A burger beside a mono "Menu", which keeps the label visible, the close second
- The mono "Menu" word alone
- A burger whose name changes to "Close" when open, which states the state twice
- A theme toggle whose name changes with the theme ("Switch to dark theme" / "Switch to light theme"), which keeps the name in the script and needs a live region to be heard
- A third "follow the system" state on the toggle, which would give a visitor who clicked a way back but changes the toggle's look and name
- Applying a system change to an open page after a pick without storing it. The next full load reads the stored pick and flips back

## Profile and share links are icons

The footer's profile links and the share row after a post are icons alone, from one outline family in the text colour, with the colour step on hover and press. Each link keeps its word as its name for screen readers and its `title` as a tooltip, with a 44 by 44 target on a phone and 32 by 32 from 640px, as the theme toggle has. A post's tags stay words with the dashed underline. Icons alone are a taste call made on renders.

Rejected:

- An icon beside each word. The label stays visible, which usability guidance asks for beside an icon, at the cost of the busiest row on the page
- Words alone, the calmest, with a one-letter link ("X") 9px wide
- A 44 by 44 target at every width, which stands the share row 12px taller than the rows beside it at 1440

## The RSS link sits in the footer's row

Last, after the profile links, so it is on every page.

Rejected: under the Posts title, which reaches one page.

## Body text is 17px on a 28px line and a 38rem measure

About 68 characters a line at 1440. Figures, tables and code keep the full column.

Rejected: a larger size at the full column, since 18px still runs to about 82 characters.

## Every list's text starts 1.625em in, with the browser's markers inside the column

Every bulleted and numbered list, in posts, on the About page and on the page parts, starts its text 1.625em (27.6px) in from the text above it, with wrapped lines under the text. The browser places each marker before the text at its own gap, and every marker sits inside the column, never left of the paragraphs' edge. 1.625em is the smallest indent at which a two-digit numeral and the page parts' mono steps stay inside it, which holds a prose list of up to 99 items and nine steps in a page part. How it is built is in `docs/patterns/lists.md`. The lists inside a diagram (steps, chips, devices and sessions) are drawn parts outside this rule – see `docs/patterns/diagrams.md`.

Rejected:

- An indent for each kind of list, as the prose plugin and the page parts had, which starts lists on different lines
- Markers hanging outside the column, in the margin, which read as too far left and which a phone's 16px gutter cuts off
- Markers pinned to the paragraphs' edge with the text 28px in, which leaves a bullet 22px from its words and needs a rule per marker kind
- 1.5em, at which a two-digit numeral and the mono steps reach 1–2px into the margin

## A narrow image sits on the left edge, with its caption inside its width

An image narrower than the column shows at its own width on the column's left edge, and its caption wraps within the image's width.

Rejected: centring the image, which leaves a left-aligned caption overhanging it on both sides, and centring the caption with it, which breaks the left edge every other block in a post keeps.

## A table's rows become labelled blocks on a phone

Below 640px each row of a table with three or more columns is a block, and each cell after the first carries its column heading as a mono label. The labels are set at build, so they are there before any script runs.

A table with two columns stays a table down to 352px, since a phone fits both columns side by side, and as blocks it repeats the same label in every row. Below that it takes the blocks too.

Rejected:

- Sideways scroll inside the table, which hides a prose table's first column
- Blocks for a two-column table at every phone width, which make an eight-row table about 40% taller at 390

## The dark theme dims a post's images

`filter: brightness(0.88)`, which brings an image's white down to about the text colour. The full-size view shows the image as it was saved. The setup page's picker stills take the same dim (`dark-dim`). Its playing walkthrough doesn't.

Rejected: no filter, which leaves a white screenshot as the brightest thing on the page.

## A diagram is ink, with the accent on its level labels

A diagram drawn for a post or a page is ink on the page's ground. Titles and filled boxes are the text colour in both themes, flat, with no gradient or shadow. Lines and panels are greys mixed from the text colour. Connectors clear the 3:1 that WCAG asks of graphics, in both themes. The accent appears only on the diagram's level labels, the small mono label that heads each level or section, as the mono line above a page's title heads the page. The chart of merged PRs has one other use: its chosen week's bar – see "A chart is a diagram with one switch". A level's number and the diagram's other mono text, such as a card's role line, take a grey.

Rejected:

- Ink only, which leaves nothing of the site's own in the diagram
- Brick fills on the filled boxes, which are large red blocks and read as a warning
- Brick on one connector, which is a hairline at the size the page shows it
- A palette other than the site's
- A raised dark surface for filled boxes in the dark theme, which makes the filled box read like the outlined one beside it

## A diagram is drawn in the page

A diagram in a post or on a page is drawn as a component on the theme tokens, at the page's text size, with real colours in both themes and no full-size view. A post's diagram is its image's drawing at a readable size: centred lead cards with their labels to the left, a half disc where a line meets a card, and labels beside their lines. On a phone it stacks, with a rail down the left from each level to the next. The cloud box diagram and the setup page's `ServerSessions` and `LaptopShut` run across at the full column. How it is built is in `docs/patterns/diagrams.md`.

Known cost: height. With its caption the agent team diagram is 1372px tall at 1440 and 2386px at 390, where the image was 862px and 457px. `ServerSessions`, which has no caption, is 315px tall at 1440 and 566px at 390. `LaptopShut`, the drawing the walkthrough opens on, is 393px tall at 1440 and 612px at 390, where the two stills it replaced were 326px at 390.

Rejected:

- An image, whose text shrinks with the column and which the dark theme can only dim
- A second image for the dark theme
- Connectors drawn by script, which show nothing until the script runs
- A drawing wider than the text column
- The cloud box diagram running top to bottom at the full column, which leaves the top of the drawing mostly empty
- Labels placed on their lines
- A project's name in mono as a session's label in `ServerSessions`, which reads as a folder rather than a job

## A chart is a diagram with one switch

The setup page's chart of merged PRs a week is drawn in the page as a diagram, in ink: the weeks before the move to the server in grey, the weeks since in the text colour. The accent sits on its two level labels, and on a bar only under the pointer or while its week is chosen. A chosen week keeps the accent after the pointer leaves, since on a phone a tap leaves no focus and nothing else would mark the week. The chart has one switch, between weighted PRs and PRs, a line above the plot that reads out a week, and a flat line across each period at its average. Its figures are fixed weekly rows from pr-pace, the open-source tool the page credits under the chart. `PrPaceChart.astro` builds it – see "A chart" in `docs/patterns/diagrams.md`.

Rejected:

- pr-pace's HTML report embedded, which brings its own styles and carries private repo names and PR titles into a public repo
- A charting library
- Bars in the accent, which are large red blocks at rest
- A chosen bar resting in ink, which leaves nothing marking the week on a phone
- A floating tooltip, which needs positioning and answers a pointer, a tap and the keyboard differently
- An animated redraw, which would join the closed set of small details
- The report's 4-week moving average, which turns the step at the move into a four-week ramp
- The report's other controls (date range, periods, splits, the repo filter, summary tiles) and its PR list

## Motion answers the visitor

Motion runs only in response to something the visitor does, lasts 400ms or less, is hand-rolled rather than a library and is removed under `prefers-reduced-motion: reduce`.

There are two exceptions, both on `/cloud-box-setup`. The drawing the walkthrough opens on plays its story once on load at the full column, for about three seconds, and is removed under reduced motion. A window that crosses into the full column plays it again.

The struck price, for a visitor on an introducer's link, answers the visitor's scroll and each movement in it is 400ms or less, but the sequence runs about 1.1 seconds from the price coming into view: a 500ms hold, a 400ms line, then two 280ms rises that end at 1,100ms and 1,140ms. It is removed under reduced motion – see "Small details are a closed set".

## Small details are a closed set

The site carries six small details that answer the visitor. The first five are for the whole site rather than per page, and they are a closed set: later work adds a site-wide detail only by replacing one of them, with an entry here.

Each detail after the fifth answers a small moment of the visitor's own on one page. Where a page gives a visitor such a moment, such as a price they qualify for or a sign their link worked, the work treats it as a chance to delight, within the site's calm, precise design. The touch is limited to that moment, borrows its motion and colour from the details above rather than adding its own, drops its motion under reduced motion and joins this list with an entry here. The struck price is the first. How the last four are built is in `docs/patterns/small-details.md`.

1. Selected text, search matches and the phone's tap flash share the accent tint
2. A post's image opens at full size on a click, a tap, Enter or Space. Rejected: a link to the image file, which leaves the site, and a sideways-scrolling figure, which loses the overview
3. Links ink in. Under the pointer a solid line in the link's colour draws over the dashed underline from the left, and leaves to the right. It aims to cover the dashes, so no dash shows beside it. The measured limits are in "The line of ink" in `docs/patterns/small-details.md`. The line is 1px, and one device pixel more on a high-density screen, where the line and the dashes snap to device pixels separately. The dashes rest at a sharp 1px, so the line can cover them: in Chromium that also makes them about 3.5px long with 1.5px gaps at every size, as Firefox's already were. A post title, which has no underline at rest, gets the line alone. On a phone the tap flash answers the tap. Rejected: the dashes at the browser's own thickness, 0.1em blurred across two pixel rows in Chromium, which no thin line covers, and a 1px line on a high-density screen, which leaves a device row of dash beside it on some links
4. The page rules itself. The first time the visitor scrolls to a labelled row, its rule draws across in the accent and dries to the border colour, and its label with it. A row already in view on arrival stays still. On a phone, opening the menu draws its rule and lifts its rows
5. Icons answer the pointer. An arrow steps 3px, a profile or share icon tilts, the moon tilts and the sun turns one notch, and the control itself never moves – see "One interaction behaviour". On a phone the theme toggle's morph answers a tap
6. The price strikes itself. On `/cloud-box-setup`, a visitor on an introducer's link sees the regular price struck through beside their own. The first time they scroll to it the regular price stands in ink, a line draws through it in the accent and dries to the price's grey, and their own price and "+ VAT" rise in beside it. A price already in view on arrival, or above it, stays still, and at rest it is a plain strikethrough. It borrows the drawn rule's 400ms and accent-to-grey and the phone menu's rise. It is limited to that one price line. Rejected: a plain strikethrough with no motion, and the visitor's price followed by "+ VAT instead of" the regular one

The reading progress bar, the theme toggle's icon morph and the copy button's "Copied" label predate the set and sit outside it, and so do the walkthrough's widening and its drawing's run on `/cloud-box-setup`, which belong to the walkthrough alone.

Rejected:

- A touch at a visitor's moment joining only by replacing a site-wide detail, which trades a detail every page carries for one line on one page
- Titles of posts the visitor has read resting in grey (`:visited`). The author sees every title grey in their own browser
- Every rule in the column drawing, which draws five lines in a row at the end of a post
- A line that thickens under the pointer. The line keeps one height in every state
- A caret after the site name, which reads as an engineer's blog
- The portrait tilting under the pointer
- A theme change wiping across the page, against "A theme change flips every colour in one frame" in `docs/patterns/colour.md`
- The line above a title typing itself, or its count running up

## Not adopted

Openings that hide the headline, scroll hijacking, 3D objects, cursor trails or particles, holographic gradients and stock illustration.
