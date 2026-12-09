import type { MetadataRoute } from "next";

const siteUrl = "https://orbita-tau-seven.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: siteUrl, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/preview`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/pricing`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/login`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/signup`, lastModified, changeFrequency: "yearly", priority: 0.4 }
  ];
}
