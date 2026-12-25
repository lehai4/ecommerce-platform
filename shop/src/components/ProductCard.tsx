import Link from "next/link";
import { formatNumber, formatRating } from "@/lib/format";
import type { Product } from "@/lib/types";
import LinkPending from "./LinkPending";
import Price, { DiscountTag } from "./Price";
import ProductImage from "./ProductImage";

export default function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  const soldOut = product.stock <= 0;
  return (
    <Link href={`/san-pham/${product.urlName}`} className="group relative block rounded-[22px]">
      <LinkPending />
      <div className="relative aspect-square overflow-hidden rounded-[22px] bg-soft">
        <div
          className={`size-full transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none ${soldOut ? "opacity-50" : ""}`}
        >
          <ProductImage
            url={product.picture}
            alt=""
            sizes="(min-width: 1280px) 300px, (min-width: 640px) 33vw, 50vw"
            eager={eager}
          />
        </div>
        {/* Keeps the edge visible around pictures on white */}
        <span aria-hidden className="absolute inset-0 rounded-[22px] ring-1 ring-black/8 ring-inset" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <DiscountTag product={product} />
          {soldOut && (
            <span className="rounded-full bg-ink px-2.5 py-1 text-sm leading-5 font-medium text-white">Hết hàng</span>
          )}
        </div>
      </div>
      <div className="px-1 pt-3">
        <h3 className="line-clamp-2 leading-snug underline-offset-4 group-hover:underline">{product.name}</h3>
        <div className="mt-1">
          <Price product={product} />
        </div>
        {(product.ratingCount > 0 || product.soldCount > 0) && (
          <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
            {product.ratingCount > 0 && (
              <span>
                <span aria-hidden className="text-star">★</span> {formatRating(product.ratingAverage)}
                <span className="sr-only"> trên 5 sao</span>
              </span>
            )}
            {product.soldCount > 0 && <span>Đã bán {formatNumber(product.soldCount)}</span>}
          </p>
        )}
      </div>
    </Link>
  );
}

export const ProductGrid = ({
  products,
  eager = 0,
  narrow,
}: {
  products: Product[];
  eager?: number;
  /** Next to the filters */
  narrow?: boolean;
}) => (
  <ul
    className={`grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-9 ${narrow ? "xl:grid-cols-4" : "lg:grid-cols-4"}`}
  >
    {products.map((p, i) => (
      <li key={p.id}>
        <ProductCard product={p} eager={i < eager} />
      </li>
    ))}
  </ul>
);
