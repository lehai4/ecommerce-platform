import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

export const isDiscounted = (p: Product) => Number(p.salePrice) < Number(p.basePrice);

export default function Price({ product, large }: { product: Product; large?: boolean }) {
  return (
    <p className={`flex flex-wrap items-baseline ${large ? "gap-x-3" : "gap-x-2"}`}>
      <span className={large ? "text-4xl font-semibold tracking-tight" : "text-lg font-semibold"}>
        {formatMoney(product.salePrice)}
      </span>
      {isDiscounted(product) && (
        <s className={`text-muted ${large ? "text-xl" : "text-sm"}`}>
          <span className="sr-only">Giá gốc </span>
          {formatMoney(product.basePrice)}
        </s>
      )}
    </p>
  );
}

export const DiscountTag = ({ product }: { product: Product }) =>
  product.discountPercentage > 0 ? (
    <span className="rounded-full bg-lime px-2.5 py-1 text-sm leading-5 font-semibold">
      −{product.discountPercentage}%
    </span>
  ) : null;
