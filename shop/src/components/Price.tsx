import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function Price({ product, large }: { product: Product; large?: boolean }) {
  const discounted = Number(product.salePrice) < Number(product.basePrice);
  return (
    <p className="flex flex-wrap items-baseline gap-x-2.5">
      <span className={`font-bold ${large ? "text-3xl tracking-tight" : "text-[17px]"} ${discounted ? "text-sale" : ""}`}>
        {formatMoney(product.salePrice)}
      </span>
      {discounted && (
        <s className={`text-muted ${large ? "text-lg" : "text-sm"}`}>
          <span className="sr-only">Giá gốc </span>
          {formatMoney(product.basePrice)}
        </s>
      )}
    </p>
  );
}

export const DiscountBadge = ({ product }: { product: Product }) =>
  product.discountPercentage > 0 ? (
    <span className="rounded-md bg-sale px-1.5 py-0.5 text-sm font-semibold text-white">
      −{product.discountPercentage}%
    </span>
  ) : null;
