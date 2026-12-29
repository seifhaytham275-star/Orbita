import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./orbita-refresh.css";
import "./compliance.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ComplianceConsent } from "@/components/compliance-consent";

const siteUrl = "https://orbita-tau-seven.vercel.app";
const siteDescription = "مساحة عمل عربية لتنظيم عمليات الشركة والمهام ومتابعة الوكلاء المتخصصين بمساعدة Astro.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Orbita | مساحة عمل ذكية لإدارة الأعمال", template: "%s | Orbita" },
  description: "استخدم Orbita لإدارة عمليات شركتك وتنظيم المهام ومتابعة فريقك من مساحة عمل عربية واحدة، مع مساعد Astro الذكي ووكلاء متخصصين ومراجعة للإجراءات قبل تنفيذها.",
  applicationName: "Orbita",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], shortcut: ["/icon.svg"] },
  openGraph: {
    type: "website",
    siteName: "Orbita",
    locale: "ar_EG",
    title: "Orbita | مساحة عمل ذكية لإدارة الأعمال",
    description: siteDescription,
    url: siteUrl,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Orbita — مساحة عمل عربية لإدارة الأعمال" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Orbita | مساحة عمل ذكية لإدارة الأعمال",
    description: siteDescription,
    images: ["/opengraph-image"]
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0a0f1a" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body><ThemeProvider>{children}<ComplianceConsent /></ThemeProvider></body>
    </html>
  );
}
