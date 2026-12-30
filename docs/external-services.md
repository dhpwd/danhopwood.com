# External services

Four services sit outside the repo. How the site talks to each is recorded here. Their dashboard state is not – it changes without a commit, so a snapshot of it here would go stale with nothing to catch it. Where a gap is known, the ticket owns it.

## Vercel

Hosts the site from the `dhpwd/danhopwood.com` GitHub repo. `danhopwood.com` is the primary domain and currently the only one serving.

`vercel.json` at the project root holds the production-side routing:

- `trailingSlash: false` – see `docs/patterns/urls.md`
- `routes` – the legacy post redirects, placed first (see `docs/patterns/urls.md`), then the Markdown routes: the alternate `link` headers, `noindex` on `.md` URLs, `Accept: text/markdown` negotiation, `{ "handle": "filesystem" }`, the redirects for retired page numbers (see `docs/patterns/urls.md`) and the Markdown 404 – see "Agents asking for Markdown" in `docs/patterns/machine-readability.md`

The site is static apart from one Vercel function, `api/subscribe.ts`, served at `POST /api/subscribe` (see Buttondown below). Vercel builds the root `api/` folder alongside the Astro build. The function runs on the Node runtime and exports the web-standard `{ fetch(request) }` handler. `pnpm dev` and `pnpm preview` don't serve it, so locally `/api/subscribe` 404s and the signup form takes its fallback.

Server code goes in root `api/`, never through the `@astrojs/vercel` adapter, which would drop the search index – see `docs/patterns/astro-build.md`.

`dhpwd.com` and `www.danhopwood.com` are both meant to redirect to the apex domain. Wiring that up is FID-547.

### Vercel Blob

The public store `danhopwood-media` holds the walkthrough on `/cloud-box-setup`, under `walkthrough/`: the full recording (`take-<hash>.mp4`). The page reads its public URL, kept in `cloud-box-setup.astro`'s frontmatter, and no token. The captions (`public/cloud-box-walkthrough.vtt`) and the poster stay in the repo: a `<track>` needs the page's own origin, since the `<video>` takes no `crossorigin`. The captions come from the box's transcribe venv with its voice-activity detector set to split on 800ms of silence with 200ms of padding, since its defaults (100ms and 30ms) cut words at short pauses. Each segment is one or more cues of up to two lines of 42 characters, and only names the model misheard are corrected.

Video lives here and not in `public/`, because the repo is public and every take committed would stay in its history. The CDN serves the files with byte ranges (a `Range` request answers `206`), which Safari on iOS needs, and caches each URL for 30 days, so a file is never overwritten:

- **Naming.** `<name>-<first 8 of the file's sha256>.mp4`, so a new encode is a new URL
- **Replacing.** Upload the new file with `vercel blob put <file> --access public --pathname walkthrough/<name>-<hash>.mp4` and point the page at it. Delete the old file with `vercel blob del <old URL>` only once production serves the page that points at the new one, since until then the live page still requests the old URL. A file uploaded and replaced before any deploy used it can go at once. `vercel blob list` reads back what is there
- **The token.** Connecting the store to the `danhopwood-com` project added `BLOB_READ_WRITE_TOKEN` to its environments, and the CLI reads it from the checkout's `.env.local`, which `vercel env pull` writes. That file also holds a `VERCEL_OIDC_TOKEN` and no `BLOB_STORE_ID`, which the CLI refuses as a half-set OIDC login, so run `vercel blob` with `VERCEL_OIDC_TOKEN` unset and the read-write token in the environment. Never commit `.env.local`

The recording is H.264 at 2560x1600, CRF 26 capped at 3Mbps, with a keyframe every 60 frames and AAC mono at 32kHz and 80kbps, `-movflags +faststart`. The audio's rate keeps the file's header small – see "Starting a click-to-play video at once" in `docs/patterns/client-scripts.md`.

## Plausible

Cloud-hosted, privacy-friendly, no cookie banner. The script tag and the vendor init snippet are in `Layout.astro`'s `<head>`. The `async` attribute makes Astro treat the tag as inline – any attribute besides `src` does – so it renders as written. No Partytown: the script is about 1KB.

Custom events use Title Case with spaces, the Plausible convention. `plausible` is typed on `Window` in `src/env.d.ts`. Two events fire:

- **Newsletter Signup** – from the submit handler in `NewsletterSignup.astro`, once per submit on both the inline and fallback paths. It counts signups started, not confirmed – the reader may still abandon Buttondown's verification step
- **Share Link** – on click in `ShareLinks.astro`, with `{ props: { platform } }` for a per-platform breakdown

Each event needs a matching goal in the Plausible dashboard before it reports. The script loads from `plausible.io` directly, so ad blockers suppress it – proxying it through `danhopwood.com` with a `vercel.json` route is the fix, and that is FID-548.

Plausible reads a `ref` query parameter as the visit's source, as it does `utm_source` ([Campaigns](https://plausible.io/docs/top-referrers#campaigns)). The introducer links on `/cloud-box-setup` (`?ref=<value>`, see Web3Forms below) therefore show visits per introducer under UTM Source in the Campaigns tab, with no event of ours. Plausible keeps the case of a `ref`, so visits on `Jane-Doe` and `jane-doe` are separate rows.

## Buttondown

Powers the Build Notes newsletter. `NewsletterSignup.astro` is embedded in `PostDetails.astro` and `AboutLayout.astro`, both as the same bordered card, and on the homepage as its `row` variant, a ledger row with no box. The form and its script are the same in all three. It subscribes the reader in place through our own function, and falls back to Buttondown's embed form in the same tab.

**Inline path.** The submit handler fires the Plausible event, disables the button and POSTs the form data to `/api/subscribe` with an 8s timeout. On a 2xx it clears the form, re-enables the button, returns focus to whichever control had it and puts "Almost there – check your inbox to confirm your subscription." in the `role="status"` paragraph below the form. The paragraph is empty until then, so the card, or the homepage row's content column, grows to fit the message (two lines on a phone). Each submit clears the message first, so a repeat success is announced again. `api/subscribe.ts` creates the subscriber with `POST https://api.buttondown.com/v1/subscribers` ([Creating a subscriber](https://docs.buttondown.com/api-subscribers-create)):

- Authenticates with the `BUTTONDOWN_API_KEY` environment variable, set in Vercel and never exposed to client code
- Sends `email_address`, `tags: ["website"]` (hard-coded, never read from the request), `ip_address` and `referrer_url`
- `ip_address` is the first `x-forwarded-for` value, which Vercel sets to the client IP. Buttondown's firewall scores the subscriber by it. Without it every signup arrives from Vercel's IPs, and the firewall may block them as repeat activity
- Sends no `type`, so double opt-in applies and a new subscriber comes back as `unactivated`. Never send `type: regular` or `X-Buttondown-Bypass-Firewall`
- Pins `X-API-Version`, because the response's `type` field depends on the API version (`subscriber_type` before `2024-08-01`) and an unpinned request uses the version pinned on the account ([Versioning](https://docs.buttondown.com/api-versioning))
- Times out after 5s, inside the client's 8s
- Logs nothing, since the request and Buttondown's response both hold the email

The function's responses: 405 for a non-POST, 403 when the browser marks the request `Sec-Fetch-Site: cross-site`, 400 for a body that isn't form data or a missing or blank email, 503 when the key is unset (without calling Buttondown) and 200 only when Buttondown returns 201 with `type: unactivated`. Anything else from Buttondown – another status, another `type` such as `blocked`, a timeout or a network error – is a 502 with `{ ok: false, upstream }`, where `upstream` is Buttondown's status code, its returned `type`, `"timeout"` or `"error"`. That is enough to diagnose a failure from the browser's network tab without exposing the email.

The 403 stops another site's page from making its visitors' browsers subscribe arbitrary addresses through our key. Each of those requests would carry a different real visitor's IP, so Buttondown's firewall would score them as unrelated signups. Browsers that don't send `Sec-Fetch-Site` pass, and same-origin and same-site requests always do.

**Honeypot.** The form carries a text input named `bd_hp` in an off-screen wrapper (`aria-hidden`, `tabindex="-1"`, `autocomplete="off"`). When it is non-empty the function returns 200 without calling Buttondown, so a bot sees a success. We don't run our own CAPTCHA: Buttondown's firewall scores API signups, and a reader it rejects lands on Buttondown's CAPTCHA page through the fallback.

**Firewall.** Buttondown's firewall scores API signups like any other, but the API path has no CAPTCHA, so a signup it flags is refused with 400 `subscriber_blocked` and the reader takes the fallback, where the embed form can challenge them instead. On the "Reject" setting the refused signup leaves no record, which keeps the fallback clean. "Accept and mark as blocked" would create a `blocked` subscriber first, so keep Reject. The stricter settings (Aggressive filtering, IP address filtering) can refuse every API signup, and Buttondown's attack mode switches both on by itself when unconfirmed subscribers pile up. When every inline signup falls back with `upstream: 400`, check the firewall settings first. The function's `upstream` carries only the status: Buttondown's API request log (buttondown.com/requests) shows each call's error code. To test the firewall without a real inbox, submit `name+firewall-0@sandbox.buttondown.com`, which adds 0 to the risk score and receives no email ([Firewall](https://docs.buttondown.com/firewall)).

**Fallback.** Any response but a 2xx, a network error or the 8s timeout re-enables the button and calls `form.submit()`, which skips the submit event and POSTs the form natively to `https://buttondown.com/api/emails/embed-subscribe/dhpwd` in the same tab. With JS off the form does the same. Buttondown's response page resolves what the API path can't: duplicate addresses (the API returns 400), firewall blocks, the API's rate limit (100 a day by default, 429), a missing key and the CAPTCHA, which in testing was Cloudflare Turnstile. Buttondown's docs rule out calling the embed endpoint with fetch for that reason ([Embedding an HTML form](https://docs.buttondown.com/building-your-subscriber-base#embedding-an-html-form)). The form's `action`, `method` and hidden inputs exist for the fallback:

- The hidden `embed=1` input is required by Buttondown's embed API
- Subscribers are tagged `website` through a hidden input. Further fields go in as `name="metadata__<key>"`
- The "Read the latest issue" link below the form points at `buttondown.com/dhpwd/archive`. It is muted relative to the Subscribe button on purpose, to keep the CTA hierarchy
- The strapline leads with the frequency and stays anti-sell. One short line, no hype

## Web3Forms

Delivers the enquiry form on `/cloud-box-setup` (`src/pages/cloud-box-setup.astro`) as an email. There is no function of ours in between: the browser posts straight to `https://api.web3forms.com/submit`, which Web3Forms recommends over server-side calls, since those need a paid plan and an allow-listed IP ([API reference](https://docs.web3forms.com/getting-started/api-reference)).

**Access key.** `PUBLIC_WEB3FORMS_ACCESS_KEY` is a public client variable in the `astro.config.ts` `env.schema`, read from `astro:env/client` into the hidden `access_key` input at build time. It is public by design: the key can only send email to the inbox it was created for, so holding it lets nobody read submissions or send anywhere else. Set it as a Vercel environment variable, and in a local `.env` for a local build, never in the repo. It is optional, so the page builds without it. Every submit then fails: the inline path shows the failure line, and the native post lands on Web3Forms' error response.

**Fields.** Besides `access_key`, the form carries:

- Hidden `subject` (`Cloud box setup enquiry via danhopwood.com`) and `from_name` (`danhopwood.com`), which set the email's subject and sender name
- A `botcheck` honeypot checkbox, off-screen with `aria-hidden` and `tabindex="-1"`. A real visitor never ticks it, so it is left out of the form data. Web3Forms marks this honeypot deprecated and recommends a captcha instead ([Honeypot](https://docs.web3forms.com/getting-started/customizations/spam-protection/spam-protection))
- `name`, `email` and `message`, all `required`. Web3Forms sets the email's reply-to from `email`
- Hidden `introducer`, empty unless the visitor arrived through an introducer's link, `/cloud-box-setup?ref=<value>`. The page's script lower-cases the `ref`, keeps it only if it matches `INTRODUCER_REF` in `src/scripts/introducer-ref.ts` (`^[a-z0-9-]{1,32}$`) and writes it as the input's default value, so the reset after an inline success keeps it. It holds the value in memory, so a visitor who follows the site's own links to another page and back still sends it. A later `ref` in the URL replaces the one held, and clears it where the form can't carry it. A full page load without the `ref`, such as a reload after such a move or a return from another site, drops it. With JavaScript off the field posts empty
- Optional `who_sent_you` ("Who introduced you (optional)"), for a buyer with no link. Where the page shows the introducer's note (below), the script hides and disables it, since `introducer` already names them, so the field is then left out of the form data

**Introducers' links.** The site keeps no list of introducers, so a new introducer needs no change to the site: the link is written by hand and works at once. An introducer's handle is their first and last name, lower case and joined by a hyphen (`?ref=jane-doe`), the separator Google recommends between words in a URL ([URL structure](https://developers.google.com/search/docs/crawling-indexing/url-structure)). `INTRODUCER_HANDLE` in `src/scripts/introducer-ref.ts` is the rule: the letters a to z only, two or more parts joined by single hyphens, 32 characters at most and a last part other than `newsletter`. Both scripts that read the `ref` lower-case it before testing it, so a link typed as `?ref=Jane-Doe` shows the same page as `?ref=jane-doe`.

- A `ref` that is a handle shows the visitor a note under the opening paragraph and their own price in the Price section – see "The setup page states one price, and tells an introduced visitor at the top" in `docs/design-decisions.md`. The name in the note is read from the handle by `introducerName()`: the first part with a capital, then the initial of the last part with no full stop, so `jane-doe` reads "Jane D" and `john-a-smith` reads "John S". A handle holds only letters, and the name is set through `textContent`, so nothing else from the URL reaches the page
- Any other `ref` shows the page as it is with no link. It still reaches the form where it matches `INTRODUCER_REF` once lower-cased: `Test` is carried as `test`, and `jane-doe-2` and `jane--doe` are carried as they are. A `ref` with any other character, or longer than 32, is dropped
- The value is the visitor's claim, not proof: any well-formed handle shows a note, whether or not a link was ever issued for it. Other sites add a `ref` to their outbound links of their own accord, and one in the handle's form shows a note too. A Ghost newsletter tags the links in its emails `?ref=<newsletter-name>-newsletter` ([`outbound-link-tagger.js`](https://github.com/TryGhost/Ghost/blob/main/ghost/core/server/services/member-attribution/outbound-link-tagger.js)), which is why a last part of `newsletter` is not a handle: such a `ref` shows no note and is still carried to the form. Any other site's `ref` of two or more hyphenated words still shows one

**Inline path.** The submit handler disables the button, clears the `role="status"` paragraph and POSTs the form data as JSON with a 10s timeout (none on Safari before 16, which lacks `AbortSignal.timeout`). Success is a 2xx whose JSON body has `success: true`, the response body Web3Forms documents for a 200. The handler then clears the form and shows the success line. Anything else – another status (400 for a bad request, 429 for the per-IP rate limit), `success` not `true`, an unparseable body, a network error or the timeout – keeps what the visitor typed and shows the failure line, whose LinkedIn link opens in a new tab so the typed text survives. Either way the button is re-enabled and takes focus, after Enter in a field too (see "Disabling a focused button drops focus" in `docs/patterns/client-scripts.md`). The LinkedIn URL comes from `SOCIALS` in `src/constants.ts`, passed to the script as the form's `data-linkedin`.

**Never send `redirect` from fetch.** Web3Forms answers a `redirect` field with a redirect to that URL, which is for the no-JavaScript path only. A fetch that follows it fails on CORS while the email still sends ([Troubleshooting](https://docs.web3forms.com/getting-started/troubleshooting)), so the visitor would see the failure line for an enquiry that arrived. The same page names the two other failures to expect: a 429 when one IP submits too often, which lifts after an hour, and a refusal of the sending domain, which Web3Forms applies to some domains by default and lifts only through its support.

**No JavaScript.** The form's `action` and `method` post it natively, and Web3Forms shows its own success page.
