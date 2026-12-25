import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { about, siteUrl } from "@/lib/constants";
import { themeBootScript } from "@/lib/theme";
import "./globals.css";

const textFont = Sofia_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-text" });
const displayFont = Sofia_Sans_Extra_Condensed({
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
});

const description = `${about.headline} ${about.now}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${about.name}, software engineer`, template: `%s, ${about.name}` },
  description,
  openGraph: { title: about.name, description, url: siteUrl, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#004f79" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={`${textFont.variable} ${displayFont.variable}`}>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
