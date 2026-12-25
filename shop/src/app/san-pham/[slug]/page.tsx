import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Gallery from "@/components/Gallery";
import JsonLd from "@/components/JsonLd";
import Price, { DiscountBadge } from "@/components/Price";
import { ProductGrid } from "@/components/ProductCard";
import Reviews from "@/components/Reviews";
import Stars from "@/components/Stars";
import { getCategoryPath, getProduct, getProducts } from "@/lib/api";
import { SHOP, SITE_URL } from "@/lib/config";
import { formatMoney, formatNumber, formatRating } from "@/lib/format";
import { imageUrl } from "@/lib/image";
import { toInt } from "@/lib/listing";
import type { Product } from "@/lib/types";

type Props = PageProps<"/san-pham/[slug]">;

const LOW_STOCK = 5;

const pictures = (p: Product) =>
  p.images.length ? p.images.map((i) => i.url) : p.picture ? [p.picture] : [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const description =
    product.description?.replace(/\s+/g, " ").trim().slice(0, 160) ||
    `${product.name}, giá ${formatMoney(product.salePrice)}.`;
  const [picture] = pictures(product);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/san-pham/${product.urlName}` },
    openGraph: {
      siteName: SHOP.name,
      locale: "vi_VN",
      type: "website",
      title: product.name,
      description,
      images: picture ? [imageUrl(picture, 1200, "limit")] : undefined,
    },
  };
}

function Stock({ stock }: { stock: number }) {
  const [color, text] =
    stock <= 0
      ? ["text-sale", "Hết hàng"]
      : stock <= LOW_STOCK
        ? ["text-sale", `Chỉ còn ${stock} sản phẩm`]
        : ["text-ok", "Còn hàng"];
  return (
    <p className={`flex items-center gap-2 font-medium ${color}`}>
      <span aria-hidden className="size-2 rounded-full bg-current" />
      {text}
    </p>
  );
}

export default async function ProductPage({ params, searchParams }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const query = await searchParams;
  const base = `/san-pham/${product.urlName}`;
  const category = product.categories[0];
  const [path, related] = await Promise.all([
    category ? getCategoryPath(category.slug) : null,
    category ? getProducts({ category: category.slug, sort: "best_selling", offset: 5 }) : null,
  ]);
  const others = related?.data.filter((p) => p.id !== product.id).slice(0, 4) ?? [];
  const urls = pictures(product);

  return (
    <div className="wrap pt-5">
      <Breadcrumbs
        items={[
          ...(path ?? []).map((c) => ({ name: c.name, href: `/danh-muc/${c.slug}` })),
          { name: product.name, href: base },
        ]}
      />
      <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-14">
        <Gallery key={product.id} urls={urls} name={product.name} />
        <div className="md:pt-4">
          <h1 className="text-3xl leading-tight font-bold tracking-tight">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-muted">
            {product.ratingCount > 0 && (
              <a href="#danh-gia" className="flex items-center gap-2 py-1 hover:text-brand">
                <Stars value={product.ratingAverage} />
                {formatRating(product.ratingAverage)} ({product.ratingCount} đánh giá)
              </a>
            )}
            {product.soldCount > 0 && <span>Đã bán {formatNumber(product.soldCount)}</span>}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Price product={product} large />
            <DiscountBadge product={product} />
          </div>
          <div className="mt-4">
            <Stock stock={product.stock} />
          </div>
          {product.description && (
            <section className="mt-8 border-t border-line pt-6">
              <h2 className="font-semibold">Mô tả</h2>
              <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line break-words">{product.description}</p>
            </section>
          )}
          {product.sku && <p className="mt-6 text-sm text-muted">Mã sản phẩm: {product.sku}</p>}
        </div>
      </div>

      <Reviews
        productId={product.id}
        base={base}
        page={toInt(query["trang-dg"], 1, 10_000) ?? 1}
        rating={toInt(query.sao, 1, 5)}
      />

      {others.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">Sản phẩm cùng loại</h2>
          <ProductGrid products={others} />
        </section>
      )}

      <JsonLd
        data={{
          "@type": "Product",
          name: product.name,
          sku: product.sku ?? undefined,
          description: product.description ?? undefined,
          image: urls.map((u) => imageUrl(u, 1200, "limit")),
          offers: {
            "@type": "Offer",
            url: new URL(base, SITE_URL).href,
            priceCurrency: "VND",
            price: product.salePrice,
            availability: `https://schema.org/${product.stock > 0 ? "InStock" : "OutOfStock"}`,
          },
          aggregateRating: product.ratingCount
            ? {
                "@type": "AggregateRating",
                ratingValue: product.ratingAverage,
                reviewCount: product.ratingCount,
              }
            : undefined,
        }}
      />
    </div>
  );
}
