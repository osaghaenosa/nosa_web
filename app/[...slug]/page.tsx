import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomPageRenderer } from "@/components/CustomPageRenderer";
import { getPublishedPage, normalizeSlug } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const path = normalizeSlug(slug.join("/"));
  const page = await getPublishedPage(path);
  if (!page) return {};

  return {
    title: page.title || path,
    description: page.description || `${page.title} — Nosa Osaghae`,
    alternates: { canonical: path },
  };
}

export default async function CustomDynamicPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const path = normalizeSlug(slug.join("/"));
  const page = await getPublishedPage(path);

  if (!page) {
    notFound();
  }

  return <CustomPageRenderer page={page} />;
}
