import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import Price, { DiscountBadge } from "@/components/Price";
import { ProductGrid } from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import { getCategories, getProducts } from "@/lib/api";
import { SHOP } from "@/lib/config";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { alternates: { canonical: "/" } };

function Section({ title, href, products }: { title: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="wrap mt-14">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <Link href={href} className="flex shrink-0 items-center gap-1 py-2 font-medium text-brand hover:text-brand-dark">
          Xem thêm <ArrowIcon width={16} height={16} />
        </Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}

export default async function HomePage() {
  const [categories, best, newest] = await Promise.all([
    getCategories(),
    getProducts({ sort: "best_selling", inStock: true, offset: 9 }),
    getProducts({ sort: "newest", offset: 8 }),
  ]);
  const [top, ...others] = best.data;

  return (
    <>
      <div className="wrap pt-5">
        <section className="grid grid-cols-1 overflow-hidden rounded-3xl bg-brand-dark text-white md:grid-cols-[1.25fr_1fr]">
          <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-14">
            <h1 className="text-[2rem] leading-[1.2] font-bold tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.15]">
              {SHOP.tagline}
            </h1>
            <p className="mt-4 max-w-md text-lg text-white/80">
              Xem giá, tình trạng còn hàng và đánh giá của người đã mua trước khi chọn.
            </p>
            <Link
              href="/san-pham"
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-brand-dark hover:bg-brand-soft"
            >
              Xem tất cả sản phẩm <ArrowIcon />
            </Link>
          </div>
          {top && (
            <Link
              href={`/san-pham/${top.urlName}`}
              className="group m-3 mt-0 flex items-center gap-4 rounded-2xl bg-white p-3 text-ink md:mt-3 md:flex-col md:items-stretch"
            >
              <div className="size-24 shrink-0 overflow-hidden rounded-xl md:h-64 md:w-full lg:h-72">
                <ProductImage url={top.picture} alt="" sizes="(min-width: 768px) 440px, 96px" eager />
              </div>
              <div className="min-w-0 md:px-2 md:pb-2">
                <p className="text-sm font-medium text-brand">Bán chạy nhất</p>
                <p className="mt-0.5 line-clamp-2 text-lg leading-snug font-semibold group-hover:text-brand">{top.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Price product={top} />
                  <DiscountBadge product={top} />
                </div>
              </div>
            </Link>
          )}
        </section>
      </div>

      {categories.length > 0 && (
        <section className="wrap mt-12">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">Danh mục</h2>
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/danh-muc/${c.slug}`}
                  className="flex h-full flex-col rounded-2xl bg-surface p-4 transition-colors hover:bg-brand-soft sm:p-5"
                >
                  {c.image && (
                    <span className="mb-3 block size-14 overflow-hidden rounded-xl">
                      <ProductImage url={c.image} alt="" sizes="56px" />
                    </span>
                  )}
                  <span className="text-lg font-semibold">{c.name}</span>
                  {c.children.length > 0 && (
                    <span className="mt-0.5 text-sm text-muted">{c.children.map((s) => s.name).join(", ")}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Section title="Bán chạy" href="/san-pham?sap-xep=ban-chay" products={others} />
      <Section title="Hàng mới" href="/san-pham" products={newest.data} />

      {newest.total === 0 && (
        <p className="wrap mt-14 text-center text-lg text-muted">Shop đang chuẩn bị hàng, bạn quay lại sau nhé.</p>
      )}
    </>
  );
}
