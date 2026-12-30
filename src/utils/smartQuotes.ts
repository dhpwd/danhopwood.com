/**
 * Curls the straight quotes in one line of text: a post's title and
 * description, a field's placeholder, and each line of a built page, which
 * `curlPageQuotes()` passes through it.
 *
 * A quote opens at the start, or after a space, a bracket or a dash. After a
 * slash it opens only before a word, since a quoted path can end in one:
 * “allow”/“deny”, but “inbox/”. Every other quote closes.
 */
export function smartQuotes(text: string): string {
  return text
    .replace(/(^|[\s([–—]|\/(?="\w))"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s([–—“]|\/(?='\w))'(?!\d\ds)/g, "$1‘")
    .replace(/'/g, "’");
}
