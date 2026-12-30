// What the `ref` in /cloud-box-setup?ref=<ref> may be, once lower-cased, for
// the setup page's form to carry it. Anything else is dropped.
export const INTRODUCER_REF = /^[a-z0-9-]{1,32}$/;

// An introducer's handle: their first and last name in kebab case (jane-doe).
// Lower-case letters only, two or more parts joined by single hyphens, 32
// characters at most. Only a `ref` in this form, once lower-cased by the
// script that reads it, changes what the page shows. The site keeps no list
// of introducers: the name shown is read from the handle – see "Web3Forms" in
// docs/external-services.md.
// A last part of "newsletter" is not a name: it is the `ref` a Ghost
// newsletter adds to the links in its emails.
export const INTRODUCER_HANDLE =
  /^(?=.{1,32}$)(?!.*-newsletter$)[a-z]+(?:-[a-z]+)+$/;

// The name the page shows for a handle: its first part as the first name,
// then the initial of its last part with no full stop (jane-doe reads
// "Jane D", and a part between the two is not shown). Null for a `ref` that
// isn't a handle. A handle holds only the letters a to z, so nothing else
// from the URL can reach the page. IntroducedNote.astro's inline script can't
// import this and repeats the rule: change the two together.
export function introducerName(ref: string) {
  if (!INTRODUCER_HANDLE.test(ref)) return null;
  const parts = ref.split("-");
  const first = parts[0];
  const last = parts[parts.length - 1];
  return `${first[0].toUpperCase()}${first.slice(1)} ${last[0].toUpperCase()}`;
}
