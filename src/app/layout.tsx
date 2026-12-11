import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { getPublicSiteUrl } from "@/lib/site-url";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
  display: "swap"
});

const siteUrl = getPublicSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Orbita | مساحة عمل ذكية لإدارة الأعمال",
    template: "%s | Orbita"
  },
  description: "استخدم Orbita لإدارة عمليات شركتك وتنظيم المهام ومتابعة فريقك من مساحة عمل عربية واحدة، مع مساعد Astro الذكي ووكلاء متخصصين ومراجعة للإجراءات قبل تنفيذها.",
  applicationName: "Orbita",
  openGraph: {
    type: "website",
    siteName: "Orbita",
    locale: "ar_EG",
    title: "Orbita | مساحة عمل ذكية لإدارة الأعمال",
    description: "مساحة عمل عربية لتنظيم عمليات الشركة والمهام ومتابعة الوكلاء المتخصصين بمساعدة Astro."
  },
  twitter: {
    card: "summary",
    title: "Orbita | مساحة عمل ذكية لإدارة الأعمال",
    description: "مساحة عمل عربية لتنظيم عمليات الشركة والمهام ومتابعة الوكلاء المتخصصين بمساعدة Astro."
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0f1a"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className={cairo.className}><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
