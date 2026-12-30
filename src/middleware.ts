import { defineMiddleware } from "astro:middleware";
import { curlPageQuotes } from "@/utils/curlPageQuotes";

// Kept in `src/`: at the repo root Vercel would run it on page views – see
// "Quotes are curled as the page is built" in docs/patterns/type.md
export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.startsWith("text/html"))
    return response;
  const page = new Response(curlPageQuotes(await response.text()), response);
  // Astro sets it on an `.mdx` file in `src/pages/`, and a curled quote is
  // longer in bytes
  page.headers.delete("content-length");
  return page;
});
