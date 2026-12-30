import { fromHtml } from "hast-util-from-html";
import { matches, select } from "hast-util-select";
import { ITEM_CONTAINERS } from "./itemContainers";
import { smartQuotes } from "./smartQuotes";

type Node = ReturnType<typeof fromHtml>["children"][number];

// Elements whose text stays as typed
const VERBATIM = /^(?:code|pre|kbd|samp|script|style|textarea|option)$/;

// Elements HTML sets inline, which a line of text runs across
const INLINE =
  /^(?:a|abbr|b|bdi|bdo|button|cite|code|data|del|dfn|em|i|img|ins|kbd|label|mark|output|picture|q|s|samp|small|source|span|strong|sub|sup|time|u|var|wbr)$/;

// Elements whose text, if any, is no part of the line they sit in
const APART = /^(?:script|style|svg|template)$/;

// A quote as the HTML may hold it, typed or escaped
const QUOTE = /['"]|&(?:quot|apos|#0*3[49]|#x0*2[27]);/gi;

/**
 * Curls the straight quotes in the text of a built page's `<body>` and moves
 * no other byte: the tree is only read, for where each quote sits in `html`.
 *
 * A quote curls by the character before it, so the text is read as the lines a
 * visitor sees: "Quotes are curled as the page is built" in
 * docs/patterns/type.md.
 */
export function curlPageQuotes(html: string): string {
  // The page's text, and each quote to curl: its place in that text and the
  // span of `html` it is written in
  let text = "";
  const quotes: { index: number; start: number; end: number }[] = [];
  // Nodes read as lines of their own, each with whether it sits in verbatim text
  const apart: [Node, boolean][] = [];

  function readText(node: Extract<Node, { type: "text" }>) {
    const from = node.position!.start.offset!;
    const written = [
      ...html.slice(from, node.position!.end.offset).matchAll(QUOTE),
    ];
    const shown = [...node.value.matchAll(/['"]/g)];
    // They differ only where the parser repaired broken markup and the slice
    // holds a tag, whose attributes must not curl
    if (written.length === shown.length)
      written.forEach((quote, i) => {
        const start = from + quote.index;
        const end = start + quote[0].length;
        quotes.push({ index: text.length + shown[i].index, start, end });
      });
    text += node.value;
  }

  // The line round code or an item container reads it as a word, "x", so a
  // quote straight after it closes whatever character it ends in
  function read(node: Node, inVerbatim: boolean) {
    if (node.type === "text") {
      if (inVerbatim) text += "x";
      else readText(node);
    }
    if (node.type !== "element") return;
    const verbatim = inVerbatim || VERBATIM.test(node.tagName);
    const items = matches(ITEM_CONTAINERS, node);
    // A template's children are held in `content`
    for (const child of (node.content ?? node).children) {
      const tag = child.type === "element" ? child.tagName : undefined;
      if (items || (tag && APART.test(tag))) {
        apart.push([child, verbatim]);
        continue;
      }
      const edge = tag && !INLINE.test(tag) ? "\n" : "";
      text += edge;
      read(child, verbatim);
      text += edge;
    }
    if (items) text += "x";
  }

  const body = select("body", fromHtml(html));
  if (body) apart.push([body, false]);
  // Grows as it is read, by what each node holds apart
  for (const [node, verbatim] of apart) {
    text += "\n";
    read(node, verbatim);
  }

  // Back in the source's order, which the tree's can differ from: what sits
  // apart is read last, and the parser moves text out of a broken table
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
