import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Jost } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.fullName} — ${site.tagline}`,
    template: `%s · ${site.fullName}`,
  },
  description: site.description,
  applicationName: site.fullName,
  keywords: ["modern Indian restaurant", "live fire", "tandoor", "tasting menu", "angeethi"],
  openGraph: {
    type: "website",
    title: site.fullName,
    description: site.tagline,
    siteName: site.fullName,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: site.fullName, description: site.tagline },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0c0a09",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${bodoni.variable} ${jost.variable} antialiased`}>
      <body>
        <noscript>
          <style>{`.js-only{display:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
