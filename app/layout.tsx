import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { ComposeProvider } from "@/components/portfolio/compose-provider";
import { SkipToComposer } from "@/components/site/site-header-client";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { JsonLd } from "@/components/seo/json-ld";
import { graph, person, website } from "@/lib/seo/schema";
import { THEME_SCRIPT } from "@/components/feel/theme";
import { AGENT_SCRIPT, AgentView } from "@/components/feel/agent-view";
import { GlobalComposer } from "@/components/portfolio/global-composer";
import { SmoothScroll } from "@/components/feel/smooth-scroll";
import { InspectOverlay } from "@/components/feel/inspect";
import { Preloader, PRELOADER_SCRIPT } from "@/components/feel/preloader";
import { projects, SITE_URL, X_HANDLE } from "@/content/registry";
import "./globals.css";

// Host Grotesk by Element Type, SIL Open Font License (public/fonts).
const host = localFont({
  variable: "--font-host",
  display: "swap",
  src: [
    { path: "../public/fonts/HostGrotesk-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/HostGrotesk-Medium.woff2", weight: "500", style: "normal" },
  ],
  fallback: ["ui-sans-serif", "system-ui", "Helvetica Neue", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

const description =
  "Connor Love is a designer and developer in Columbus, Ohio, and a computer science and engineering student at Ohio State. Ask about his work and the page composes itself around your question: HonestUI, Handwork, Swipz, and more.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Connor Love — Designer & developer",
    template: "%s — Connor Love",
  },
  description,
  applicationName: "Connor Love",
  authors: [{ name: "Connor Love", url: SITE_URL }],
  creator: "Connor Love",
  alternates: { canonical: "/", types: { "text/plain": "/llms.txt", "text/markdown": "/index.md" } },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: {
    title: "Connor Love — Designer & developer",
    description: "A portfolio that composes itself around what you want to see.",
    url: SITE_URL,
    siteName: "Connor Love",
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", creator: X_HANDLE },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8f6" },
    { media: "(prefers-color-scheme: dark)", color: "#121413" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-gray-color="sage" className={host.variable} suppressHydrationWarning>
      <head>
        {/* Applies the saved theme before the first paint, so there is no flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: AGENT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_SCRIPT }} />
      </head>
      <body>
        <Preloader />
        <JsonLd data={graph(website, person)} />
        <a className="skip" href="#main">
          Skip to main content
        </a>
        <SmoothScroll />
        <InspectOverlay />
        <ComposeProvider>
          <Suspense fallback={null}><SkipToComposer /></Suspense>
          <SiteHeader />
          {children}
          <SiteFooter />
          {/* It reads the URL, so it streams in after the page. */}
          <Suspense fallback={null}>
            <GlobalComposer projects={projects.map((p) => ({ id: p.id, title: p.title }))} />
          </Suspense>
          <Suspense fallback={null}>
            <AgentView />
          </Suspense>
        </ComposeProvider>
        {process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}
