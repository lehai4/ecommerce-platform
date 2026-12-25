import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/AddToCart";
import Breadcrumbs from "@/components/Breadcrumbs";
import Gallery from "@/components/Gallery";
import JsonLd from "@/components/JsonLd";
import Price, { isDiscounted } from "@/components/Price";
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
      ? ["text-low", "Hết hàng"]
      : stock <= LOW_STOCK
        ? ["text-low", `Chỉ còn ${stock} sản phẩm`]
        : ["text-ok", "Còn hàng"];
  return (
    <p className={`flex items-center gap-2 font-semibold ${color}`}>
      <span aria-hidden className="size-2 rounded-full bg-current" />
      {text}
    </p>
  );
}

const Description = ({ text, className }: { text: string; className: string }) => (
  <section className={className}>
    <h2 className="text-xl">Mô tả sản phẩm</h2>
    <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line break-words">{text}</p>
  </section>
);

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
  // A short description fits next to the pictures
  const text = product.description?.trim();
  const [shortText, longText] = text && text.length > 500 ? [null, text] : [text, null];

  return (
    <div className="wrap pt-3">
      <Breadcrumbs
        items={[
          ...(path ?? []).map((c) => ({ name: c.name, href: `/danh-muc/${c.slug}` })),
          { name: product.name, href: base },
        ]}
      />
      <div className="mt-2 grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-14">
        <Gallery key={product.id} urls={urls} name={product.name} />
        <div className="lg:pt-6">
          <h1 className="text-3xl leading-tight sm:text-[42px]">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
            {product.ratingCount > 0 && (
              <a href="#danh-gia" className="flex items-center gap-1.5 py-1 underline-offset-4 hover:underline">
                <span className="font-semibold text-ink">{formatRating(product.ratingAverage)}</span>
                <Stars value={product.ratingAverage} />
                <span className="ml-1">{product.ratingCount} đánh giá</span>
              </a>
            )}
            {product.soldCount > 0 && <span>Đã bán {formatNumber(product.soldCount)}</span>}
          </div>
          <div className="mt-5">
            <Price product={product} large />
            {isDiscounted(product) && (
              <p className="mt-3 inline-block rounded-full bg-lime px-4 py-1.5 font-medium">
                Giảm {product.discountPercentage}%, rẻ hơn{" "}
                {formatMoney(Number(product.basePrice) - Number(product.salePrice))}
              </p>
            )}
          </div>
          {product.stock > 0 && <AddToCart key={product.id} productId={product.id} max={Math.min(product.stock, 100)} />}
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 border-t border-line pt-6">
            <dt className="text-muted">Tình trạng</dt>
            <dd>
              <Stock stock={product.stock} />
            </dd>
            {product.categories.length > 0 && (
              <>
                <dt className="text-muted">Danh mục</dt>
                <dd className="flex flex-wrap gap-x-3">
                  {product.categories.map((c) => (
                    <Link key={c.id} href={`/danh-muc/${c.slug}`} className="underline underline-offset-4 hover:no-underline">
                      {c.name}
                    </Link>
                  ))}
                </dd>
              </>
            )}
            {product.sku && (
              <>
                <dt className="text-muted">Mã sản phẩm</dt>
                <dd>{product.sku}</dd>
              </>
            )}
          </dl>
          {shortText && <Description text={shortText} className="mt-6 border-t border-line pt-6" />}
        </div>
      </div>

      {longText && <Description text={longText} className="mt-14" />}

      <Reviews
        productId={product.id}
        base={base}
        page={toInt(query["trang-dg"], 1, 10_000) ?? 1}
        rating={toInt(query.sao, 1, 5)}
      />

      {others.length > 0 && (
        <section className="mt-16 sm:mt-20">
          <h2 className="mb-5 text-[26px] sm:mb-6 sm:text-4xl">Sản phẩm cùng loại</h2>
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
