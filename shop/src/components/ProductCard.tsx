import Link from "next/link";
import { formatNumber, formatRating } from "@/lib/format";
import type { Product } from "@/lib/types";
import LinkPending from "./LinkPending";
import Price, { DiscountBadge } from "./Price";
import ProductImage from "./ProductImage";

export default function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  const soldOut = product.stock <= 0;
  return (
    <Link href={`/san-pham/${product.urlName}`} className="group relative block rounded-2xl">
      <LinkPending />
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
        <div className={`size-full transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none ${soldOut ? "opacity-45" : ""}`}>
          <ProductImage
            url={product.picture}
            alt=""
            sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
            eager={eager}
          />
        </div>
        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
          <DiscountBadge product={product} />
          {soldOut && (
            <span className="rounded-md bg-ink px-1.5 py-0.5 text-sm font-semibold text-white">Hết hàng</span>
          )}
        </div>
      </div>
      <h3 className="mt-3 line-clamp-2 leading-snug font-medium group-hover:text-brand">{product.name}</h3>
      <div className="mt-1">
        <Price product={product} />
      </div>
      {(product.ratingCount > 0 || product.soldCount > 0) && (
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted">
          {product.ratingCount > 0 && (
            <span>
              <span aria-hidden className="text-star">★</span> {formatRating(product.ratingAverage)}
              <span className="sr-only"> trên 5 sao</span>
            </span>
          )}
          {product.soldCount > 0 && <span>Đã bán {formatNumber(product.soldCount)}</span>}
        </p>
      )}
    </Link>
  );
}

export const ProductGrid = ({ products, eager = 0 }: { products: Product[]; eager?: number }) => (
  <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4">
    {products.map((p, i) => (
      <li key={p.id}>
        <ProductCard product={p} eager={i < eager} />
      </li>
    ))}
  </ul>
);
