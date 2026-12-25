import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Listing from "@/components/Listing";
import PageTitle from "@/components/PageTitle";
import { getCategories } from "@/lib/api";
import { listingHref, readFilters } from "@/lib/listing";

export async function generateMetadata({ searchParams }: PageProps<"/san-pham">): Promise<Metadata> {
  const { q, page, onSale } = readFilters(await searchParams);
  return {
    title: q ? `Tìm “${q}”` : onSale ? "Đang giảm giá" : "Tất cả sản phẩm",
    alternates: { canonical: listingHref("/san-pham", { sort: "moi-nhat", page, onSale }, { page }) },
    // Search results are not worth a place in Google
    robots: q ? { index: false } : undefined,
  };
}

export default async function ProductsPage({ searchParams }: PageProps<"/san-pham">) {
  const filters = readFilters(await searchParams);
  const categories = await getCategories();
  return (
    <div className="wrap pt-3">
      <Breadcrumbs items={[{ name: "Sản phẩm", href: "/san-pham" }]} />
      <PageTitle
        title={filters.q ? `Kết quả cho “${filters.q}”` : filters.onSale ? "Đang giảm giá" : "Tất cả sản phẩm"}
        color={filters.onSale ? "bg-lime" : filters.q ? "bg-soft" : "bg-yellow"}
      />
      <Listing base="/san-pham" filters={filters} subcategories={categories} />
    </div>
  );
}
