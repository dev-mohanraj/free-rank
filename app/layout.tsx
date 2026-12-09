import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FreeModelIndex — Free AI Models & Tools Directory",
    template: "%s | FreeModelIndex",
  },
  description:
    "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, and commercial rights. No login required.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "FreeModelIndex",
    title: "FreeModelIndex — Free AI Models & Tools Directory",
    description:
      "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, and commercial rights.",
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "FreeModelIndex — Free AI Models & Tools Directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FreeModelIndex — Free AI Models & Tools Directory",
    description:
      "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, and commercial rights.",
    images: ["/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoDevanagari.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => { try { const stored = localStorage.getItem("fmi-theme"); const preference = stored === "light" || stored === "dark" ? stored : "dark"; const dark = preference === "dark"; document.documentElement.dataset.theme = preference; document.documentElement.classList.toggle("dark", dark); document.documentElement.style.colorScheme = dark ? "dark" : "light"; } catch (_) {} })();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col bg-surface-0 text-text-0">
        <SiteHeader />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
