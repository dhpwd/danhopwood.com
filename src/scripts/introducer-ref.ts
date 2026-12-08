// What an introducer's `ref` may be, in /cloud-box-setup?ref=<ref>. The setup
// page's script holds the URL's value to it, and the page's build holds each
// row of its `introducers` list to it, so no row can be one a link never
// matches.
export const INTRODUCER_REF = /^[a-z0-9-]{1,32}$/;
