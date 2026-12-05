import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Readex_Pro, IBM_Plex_Mono, Alexandria } from "next/font/google";
import "./globals.css";
import "@/components/prototype/prototype.css";

// Readex Pro: display (Arabic + Latin in one design, so both scripts share rhythm).
const display = Readex_Pro({
  variable: "--font-display",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// IBM Plex Sans Arabic: text and UI (engineered, very readable at small sizes).
const text = IBM_Plex_Sans_Arabic({
  variable: "--font-text",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Alexandria: geometric display for the "bold" prototype style.
const bold = Alexandria({
  variable: "--font-bold",
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

// Plex Mono: small technical labels only.
const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "استوديو النماذج · Prototype Studio",
    template: "%s · Prototype Studio",
  },
  description:
    "احكِ فكرتك الصحية وخلال دقيقة يكون عندك نموذج تطبيق تضغط فيه وتعدّله وتشاركه. Describe a health app idea and get a clickable prototype in a minute.",
  openGraph: {
    title: "استوديو النماذج · Prototype Studio",
    description: "From a spoken idea to a clickable health app prototype.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#F3F4F7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${display.variable} ${text.variable} ${mono.variable} ${bold.variable}`}>
      <body>{children}</body>
    </html>
  );
}
