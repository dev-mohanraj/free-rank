import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari, JetBrains_Mono, Poppins } from "next/font/google";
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

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: "#111415",
};

export const metadata: Metadata = {
  title: {
    default: "FreeRank — Free AI Models & Tools Directory",
    template: "%s | FreeRank",
  },
  description:
    "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, and commercial rights. No login required.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "FreeRank",
    title: "FreeRank — Free AI Models & Tools Directory",
    description:
      "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, and commercial rights.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FreeRank — Free AI Models & Tools Directory",
    description:
      "Find the best free AI models and tools. Daily re-ranked by Free Score. Compare free tiers, limits, and commercial rights.",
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
      className={`${inter.variable} ${notoDevanagari.variable} ${jetbrainsMono.variable} ${poppins.variable} dark h-full antialiased`}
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
