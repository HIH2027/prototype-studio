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

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ibni.site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "ابنِ · استوديو النماذج",
    template: "%s · ابنِ",
  },
  description:
    "احكِ فكرتك الصحية وخلال ثوانٍ يكون عندك نموذج تطبيق تضغط فيه وتعدّله وتشاركه مع لجنة التحكيم. Describe a health app idea and get a clickable prototype in seconds.",
  openGraph: {
    title: "ابنِ · استوديو النماذج",
    description:
      "احكِ فكرتك الصحية وخلال ثوانٍ يكون عندك ثلاثة اتجاهات لتطبيق تفاعلي جاهز للتجربة والعرض برمز QR.",
    siteName: "ابنِ · Ibni",
    locale: "ar_SA",
    alternateLocale: ["en_US"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ابنِ · استوديو النماذج",
    description:
      "احكِ فكرتك الصحية وخلال ثوانٍ يكون عندك نموذج تطبيق تفاعلي تضغط فيه وتعدّله وتشاركه برمز QR.",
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
