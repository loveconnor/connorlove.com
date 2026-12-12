import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    qualities: [75, 80],
    formats: ["image/avif", "image/webp"],
  },
  async rewrites() {
    // Every page has a Markdown twin for agents (app/md): add .md to the
    // path, or ask for the page itself with Accept: text/markdown.
    const pages = "/:path((?!_next|api|md|media|work/|fonts)[^.]*)";
    return {
      beforeFiles: [
        { source: "/index.md", destination: "/md" },
        { source: "/:path([^.]+)\\.md", destination: "/md/:path" },
        { source: "/", destination: "/md", has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }] },
        { source: pages, destination: "/md/:path", has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }] },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    // Case studies used to live under /work/[slug].
    return [
      { source: "/projects/lovesans", destination: "/projects/ternive", permanent: true },
      { source: "/projects/lovesans.md", destination: "/projects/ternive.md", permanent: true },
      { source: "/work/:slug", destination: "/projects/:slug", permanent: true },
    ];
  },
  turbopack: {
    root: __dirname,
    rules: {
      // Markdown under content/ is imported as plain text (content/connor.md).
      "*.md": { type: "text" },
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
