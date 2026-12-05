import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ابنِ · استوديو النماذج",
    short_name: "ابنِ",
    description: "احكِ فكرتك الصحية وخلال ثوانٍ يكون عندك نموذج تطبيق تفاعلي تضغط فيه وتعدّله وتشاركه.",
    start_url: "/",
    display: "standalone",
    background_color: "#F3F4F7",
    theme_color: "#0B1F3A",
    lang: "ar",
    dir: "rtl",
    icons: [
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/ibni-mark.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
