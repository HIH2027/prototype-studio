import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadShared } from "@/server/store";
import { SharedView } from "@/components/studio/SharedView";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ d?: string; pitch?: string; embed?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ id }, { d }] = await Promise.all([params, searchParams]);
  const spec = await loadShared(id, d);
  if (!spec) return { title: "Prototype" };
  const description = spec.tagline ?? spec.solution ?? (spec.lang === "ar" ? "نموذج تطبيق تفاعلي على ابنِ" : "Interactive health app prototype on Ibni");
  return {
    title: spec.name,
    description,
    openGraph: {
      title: `${spec.name} · ابنِ`,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${spec.name} · ابنِ`,
      description,
    },
    robots: { index: false, follow: false },
  };
}

export default async function SharedPage({ params, searchParams }: Props) {
  const [{ id }, { d, pitch, embed }] = await Promise.all([params, searchParams]);
  const spec = await loadShared(id, d);
  if (!spec) notFound();
  return <SharedView spec={spec} pitch={pitch === "1"} embed={embed === "1"} />;
}
