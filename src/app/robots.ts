import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/admin/", "/api/"]
    },
    sitemap: "https://orbita-tau-seven.vercel.app/sitemap.xml"
  };
}
