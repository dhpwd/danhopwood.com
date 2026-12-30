/**
 * Curls straight quotes in frontmatter text, which never reaches the smart
 * punctuation a post's body gets.
 */
export function smartQuotes(text: string): string {
  return text
    .replace(/(^|[\s([–—/])"/g, "$1“")
    .replace(/"/g, "”")
    .replace(/(^|[\s([–—/“])'(?!\d\ds)/g, "$1‘")
    .replace(/'/g, "’");
}
