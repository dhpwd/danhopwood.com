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
  const apart: [Node, boolean][] = [];

  function readText(node: Extract<Node, { type: "text" }>, verbatim: boolean) {
    if (verbatim) {
      // Read as a word, so a quote after `foo(` in code still closes
      text += "x";
      return;
    }
    const from = node.position!.start.offset!;
    const written = [
      ...html.slice(from, node.position!.end.offset).matchAll(QUOTE),
    ];
    const read = [...node.value.matchAll(/['"]/g)];
    // They differ only where the parser repaired broken markup and the slice
    // holds a tag, whose attributes must not curl
    if (written.length === read.length)
      written.forEach((quote, i) => {
        const start = from + quote.index;
        const end = start + quote[0].length;
        quotes.push({ index: text.length + read[i].index, start, end });
      });
    text += node.value;
  }

  function readChildren(node: Node, verbatim: boolean) {
    if (node.type !== "element") return;
    const items = matches(ITEM_CONTAINERS, node);
    // A template's children are held in `content`
    for (const child of (node.content ?? node).children) {
      if (child.type === "text") readText(child, verbatim);
      if (child.type !== "element") continue;
      const childVerbatim = verbatim || VERBATIM.test(child.tagName);
      if (APART.test(child.tagName)) {
        apart.push([child, childVerbatim]);
        continue;
      }
      const edge = items || !INLINE.test(child.tagName) ? "\n" : "";
      text += edge;
      readChildren(child, childVerbatim);
      text += edge;
    }
  }

  const body = select("body", fromHtml(html));
  if (body) apart.push([body, false]);
  // Grows as it is read, by what each node holds apart
  for (const [node, verbatim] of apart) {
    text += "\n";
    readChildren(node, verbatim);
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
