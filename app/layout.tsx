import type { Metadata, Viewport } from "next";
import { JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { CommandPalette } from "@/components/editor/CommandPalette";
import { EditorTabs } from "@/components/editor/EditorTabs";
import { MobileNav } from "@/components/editor/MobileNav";
import { SidePanel } from "@/components/editor/SidePanel";
import { StatusBar } from "@/components/editor/StatusBar";
import { TitleBar } from "@/components/editor/TitleBar";
import { about, siteUrl } from "@/lib/constants";
import { themeBootScript } from "@/lib/theme";
import "./globals.css";

const monoFont = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${about.name}, software engineer`, template: `%s, ${about.name}` },
  description: about.headline,
  openGraph: { title: about.name, description: about.headline, url: siteUrl, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f0f1f5" },
    { media: "(prefers-color-scheme: dark)", color: "#16161e" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={monoFont.variable}>
        <a href="#main" className="skip-link">Skip to content</a>
        <TitleBar />
        <div className="flex">
          <div className="min-w-0 grow">
            <EditorTabs />
            {children}
          </div>
          <SidePanel />
        </div>
        <StatusBar />
        <MobileNav />
        <CommandPalette />
      </body>
    </html>
  );
}
