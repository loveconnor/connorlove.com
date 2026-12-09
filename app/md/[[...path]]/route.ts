import { agentDoc, agentPaths } from "@/lib/agent/markdown";

// The Markdown twin of every page. Reached through rewrites in next.config:
// /path.md, or any page URL requested with Accept: text/markdown.
export function generateStaticParams() {
  return agentPaths().map((p) => ({ path: p === "/" ? [] : p.slice(1).split("/") }));
}

export async function GET(_: Request, ctx: RouteContext<"/md/[[...path]]">) {
  const { path } = await ctx.params;
  const doc = agentDoc("/" + (path ?? []).join("/"));
  if (!doc) return new Response("# Not found\n\nThere is no page at this path. Start at /index.md or /llms.txt.\n", { status: 404, headers: { "content-type": "text/markdown; charset=utf-8" } });
  return new Response(doc.markdown, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      vary: "Accept",
      "x-robots-tag": "noindex",
      link: `<https://www.connorlove.com${doc.path === "/" ? "" : doc.path}>; rel="canonical"`,
    },
  });
}
