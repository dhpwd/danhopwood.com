import { fromHtml } from "hast-util-from-html";
import { select } from "hast-util-select";
import { smartQuotes } from "./smartQuotes";

type Node = ReturnType<typeof fromHtml>["children"][number];

// Text a reader copies, a form sends or a browser runs, so it stays as typed
const VERBATIM = /^(?:code|pre|kbd|samp|script|style|textarea|option)$/;

// Elements a line of text runs across. Any other element breaks the line
const INLINE =
  /^(?:a|abbr|b|bdi|bdo|cite|code|data|del|dfn|em|i|ins|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|wbr)$/;

// A quote as the HTML may hold it, typed or escaped
const QUOTE = /['"]|&(?:quot|apos|#0*3[49]|#x0*2[27]);/gi;

/**
 * Curls the straight quotes in the text of a built page's `<body>` and moves
 * no other byte: the tree is only read, for where each quote sits in `html`.
 * What is left as typed and why: "Quotes are curled as the page is built" in
 * docs/patterns/type.md.
 */
export function curlPageQuotes(html: string): string {
  // The body's text, and each quote to curl: its place in that text and the
  // span of `html` it is written in
  let text = "";
  const quotes: { index: number; start: number; end: number }[] = [];

  function visit(node: Node, verbatim: boolean) {
    if (node.type === "text") {
      const from = node.position!.start.offset!;
      const written = [
        ...html.slice(from, node.position!.end.offset).matchAll(QUOTE),
      ];
      const read = [...node.value.matchAll(/['"]/g)];
      // They differ only where the parser repaired broken markup and the slice
      // holds a tag, whose attributes must not curl
      if (!verbatim && written.length === read.length)
        written.forEach((quote, i) => {
          const start = from + quote.index;
          const end = start + quote[0].length;
          quotes.push({ index: text.length + read[i].index, start, end });
        });
      text += node.value;
    }
    if (node.type !== "element") return;
    const edge = INLINE.test(node.tagName) ? "" : "\n";
    text += edge;
    // A template's children are held in `content`
    for (const child of (node.content ?? node).children)
      visit(child, verbatim || VERBATIM.test(node.tagName));
    text += edge;
  }

  const body = select("body", fromHtml(html));
  if (body) visit(body, false);

  // The parser moves text out of a broken table, so the tree's order can
  // differ from the source's
  quotes.sort((a, b) => a.start - b.start);

  const curled = smartQuotes(text);
  let out = "";
  let copied = 0;
  for (const { index, start, end } of quotes) {
    out += html.slice(copied, start) + curled[index];
    copied = end;
  }
  return out + html.slice(copied);
}
