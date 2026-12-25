import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon } from "@/components/icons";
import { ProductGrid } from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import { getCategories, getProducts } from "@/lib/api";
import { categoryColor, flatten } from "@/lib/colors";
import { HERO, SHOP } from "@/lib/config";
import { formatMoney } from "@/lib/format";
import { SALE_HREF } from "@/lib/listing";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const tile = "group relative block h-full overflow-hidden rounded-[22px]";
const zoom = "size-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none";

/** A product as a picture with its name and price on top */
const ProductTile = ({ product, sizes }: { product: Product; sizes: string }) => (
  <Link href={`/san-pham/${product.urlName}`} className={tile}>
    <div className={zoom}>
      <ProductImage url={product.picture} alt="" sizes={sizes} eager />
    </div>
    <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent px-4 pt-14 pb-4 text-white sm:px-5">
      <p className="line-clamp-2 leading-snug font-semibold sm:text-xl">{product.name}</p>
      <p className="mt-0.5">{formatMoney(product.salePrice)}</p>
    </div>
  </Link>
);

const Section = ({ title, href, children }: { title: string; href: string; children: ReactNode }) => (
  <section className="wrap mt-14 sm:mt-20">
    <div className="mb-5 flex items-baseline justify-between gap-4 sm:mb-6">
      <h2 className="text-[26px] sm:text-4xl">{title}</h2>
      <Link href={href} className="flex shrink-0 items-center gap-1.5 py-1.5 font-medium underline-offset-4 hover:underline">
        Xem hết <ArrowIcon width={18} height={18} strokeWidth={2.2} />
      </Link>
    </div>
    {children}
  </section>
);

export default async function HomePage() {
  const [categories, sale, best, newest] = await Promise.all([
    getCategories(),
    getProducts({ sort: "discount_desc", onSale: true, offset: 20 }),
    getProducts({ sort: "best_selling", inStock: true, offset: 12 }),
    getProducts({ sort: "newest", offset: 8 }),
  ]);
  const all = flatten(categories);
  const hero = all.some((c) => c.slug === HERO.category);
  // The deepest categories say best what is sold
  const tiles = all.filter((c) => c.children.length === 0).slice(0, 8);
  const discount = sale.data[0]?.discountPercentage;

  // Tiles: products with a picture, the discounted ones that sell best first
  const pictured = [
    ...sale.data.filter((p) => p.stock > 0).sort((a, b) => b.soldCount - a.soldCount),
    ...best.data,
  ].filter((p, i, list) => p.picture && list.findIndex((x) => x.id === p.id) === i);
  const [first, second, third] = pictured;
  const shown = [first, second].map((p) => p?.id);
  const popular = best.data.filter((p) => !shown.includes(p.id)).slice(0, 8);

  return (
    <>
      <div className="wrap grid auto-rows-[172px] grid-cols-2 gap-3 pt-2 sm:auto-rows-[230px] sm:gap-4 lg:grid-cols-4">
        <div className="col-span-2 row-span-2">
          {hero || !third ? (
            <Link href={hero ? `/danh-muc/${HERO.category}` : "/san-pham"} className={`${tile} bg-yellow`}>
              {hero && (
                <div className={zoom}>
                  <ProductImage url={HERO.picture} alt="" sizes="(min-width: 1024px) 620px, 100vw" eager />
                </div>
              )}
              <h1 className="absolute top-6 left-6 max-w-[5.5em] text-[34px] leading-[1.12] sm:top-9 sm:left-9 sm:text-6xl">
                {hero ? HERO.title : SHOP.tagline}
              </h1>
              <span className="pill absolute bottom-6 left-6 sm:bottom-9 sm:left-9">
                {hero ? HERO.button : "Xem sản phẩm"}
              </span>
            </Link>
          ) : (
            <>
              <h1 className="sr-only">{SHOP.name}</h1>
              <ProductTile product={third} sizes="(min-width: 1024px) 620px, 100vw" />
            </>
          )}
        </div>
        {first && <ProductTile product={first} sizes="(min-width: 1024px) 310px, 50vw" />}
        <Link
          href={discount ? SALE_HREF : "/san-pham?sap-xep=ban-chay"}
          className={`${tile} flex flex-col justify-end bg-lime p-4 transition-colors hover:bg-[#c6e740] sm:p-6`}
        >
          <ArrowIcon
            width={28}
            height={28}
            strokeWidth={2.2}
            className="absolute top-4 right-4 transition-transform group-hover:translate-x-1 sm:top-6 sm:right-6"
          />
          {discount ? (
            <>
              <span className="text-[44px] leading-none font-semibold tracking-tight sm:text-6xl">−{discount}%</span>
              <span className="mt-2 leading-snug">{sale.total} món đang giảm giá</span>
            </>
          ) : (
            <span className="text-3xl leading-tight font-semibold tracking-tight">Xem hàng bán chạy</span>
          )}
        </Link>
        {second && (
          <div className="col-span-2">
            <ProductTile product={second} sizes="(min-width: 1024px) 620px, 100vw" />
          </div>
        )}
      </div>

      {tiles.length > 0 && (
        <section className="wrap mt-14 sm:mt-20">
          <h2 className="mb-5 text-[26px] sm:mb-6 sm:text-4xl">Mua theo danh mục</h2>
          <ul className={`grid grid-cols-2 gap-3 sm:gap-4 ${tiles.length % 4 === 0 ? "lg:grid-cols-4" : "sm:grid-cols-3"}`}>
            {tiles.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/danh-muc/${c.slug}`}
                  className={`group flex h-28 items-center justify-between gap-2 overflow-hidden rounded-[22px] pr-3 pl-4 sm:h-36 sm:pr-5 sm:pl-6 ${categoryColor(categories, c.slug)}`}
                >
                  <span className="text-lg leading-tight font-semibold underline-offset-4 group-hover:underline sm:text-2xl">
                    {c.name}
                  </span>
                  {c.image && (
                    <span className="size-16 shrink-0 overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none sm:size-24">
                      <ProductImage url={c.image} alt="" sizes="96px" />
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {popular.length > 0 && (
        <Section title="Đang bán chạy" href="/san-pham?sap-xep=ban-chay">
          <ProductGrid products={popular} />
        </Section>
      )}
      {newest.data.length > 0 ? (
        <Section title="Mới về" href="/san-pham">
          <ProductGrid products={newest.data} />
        </Section>
      ) : (
        <p className="wrap py-16 text-center text-lg text-muted">Shop đang chuẩn bị hàng, bạn quay lại sau nhé.</p>
      )}
    </>
  );
}
