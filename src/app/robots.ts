import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ibni.site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/p/"],
    },
    sitemap: `${SITE.replace(/\/$/, "")}/sitemap.xml`,
  };
}
