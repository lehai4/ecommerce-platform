import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Listing from "@/components/Listing";
import { getCategories } from "@/lib/api";
import { listingHref, readFilters } from "@/lib/listing";

export async function generateMetadata({ searchParams }: PageProps<"/san-pham">): Promise<Metadata> {
  const { q, page } = readFilters(await searchParams);
  return {
    title: q ? `Tìm “${q}”` : "Tất cả sản phẩm",
    alternates: { canonical: listingHref("/san-pham", { sort: "moi-nhat", page }, { page }) },
    // Search results are not worth a place in Google
    robots: q ? { index: false } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: PageProps<"/san-pham">) {
  const filters = readFilters(await searchParams);
  const categories = await getCategories();
  return (
    <div className="wrap pt-5">
      <Breadcrumbs items={[{ name: "Sản phẩm", href: "/san-pham" }]} />
      <h1 className="mt-3 text-3xl font-bold tracking-tight">
        {filters.q ? `Kết quả cho “${filters.q}”` : "Tất cả sản phẩm"}
      </h1>
      <Listing base="/san-pham" filters={filters} subcategories={categories} />
    </div>
  );
}
