import { defineMiddleware } from "astro:middleware";
import { curlPageQuotes } from "@/utils/curlPageQuotes";

// Astro middleware, which runs once per page in the build, and on each request
// in `pnpm dev`. It stays in `src/`: at the repo root Vercel would deploy it as
// Routing Middleware – see docs/patterns/type.md
export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.startsWith("text/html"))
    return response;
  const page = new Response(curlPageQuotes(await response.text()), response);
  // Astro sets it on an `.mdx` page, and a curled quote is longer in bytes
  page.headers.delete("content-length");
  return page;
});
