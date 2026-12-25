import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Listing from "@/components/Listing";
import { getCategoryPath } from "@/lib/api";
import { listingHref, readFilters } from "@/lib/listing";

type Props = PageProps<"/danh-muc/[slug]">;

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategoryPath(slug))?.at(-1);
  if (!category) notFound();
  const { page } = readFilters(await searchParams);
  return {
    title: category.name,
    description: category.description ?? undefined,
    alternates: {
      canonical: listingHref(`/danh-muc/${category.slug}`, { sort: "moi-nhat", page }, { page }),
    },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const path = await getCategoryPath(slug);
  if (!path) notFound();
  const category = path.at(-1)!;
  return (
    <div className="wrap pt-5">
      <Breadcrumbs items={path.map((c) => ({ name: c.name, href: `/danh-muc/${c.slug}` }))} />
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{category.name}</h1>
      {category.description && <p className="mt-1 max-w-prose text-muted">{category.description}</p>}
      <Listing
        base={`/danh-muc/${category.slug}`}
        filters={readFilters(await searchParams)}
        category={category.slug}
        subcategories={category.children}
      />
    </div>
  );
}
