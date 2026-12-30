/**
 * Shiki transformer that marks each bullet line of a `markdown` block, so the
 * lines it wraps to hang under its text – see `.list-line` in
 * `src/styles/typography.css`.
 */
export const transformerListLines = () => ({
  line(node, line) {
    if (this.options.lang !== "markdown") return;
    if (this.source.split("\n")[line - 1].startsWith("- "))
      this.addClassToHast(node, "list-line");
  },
});
