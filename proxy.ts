import { NextResponse, type NextRequest } from "next/server";
import { getProject } from "@/content/registry";
import { getEssay } from "@/lib/writing";

// Check before the cached page shell starts streaming and commits a 200.
// Markdown requests have their own lookup and response in app/md.
export function proxy(request: NextRequest) {
  const [, collection, segment] = request.nextUrl.pathname.split("/");
  if (segment.endsWith(".md") || request.headers.get("accept")?.includes("text/markdown")) {
    return NextResponse.next();
  }
  const notFound = () => NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
  let slug: string;
  try {
    slug = decodeURIComponent(segment);
  } catch {
    return notFound();
  }
  const entry = collection === "projects" ? getProject(slug) : getEssay(slug);
  return entry ? NextResponse.next() : notFound();
}

export const config = { matcher: ["/projects/:slug", "/writing/:slug"] };
