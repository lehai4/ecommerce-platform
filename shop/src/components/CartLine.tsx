"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { setQuantity } from "@/actions/cart";
import { formatMoney } from "@/lib/format";
import type { CartItem, CartWarning } from "@/lib/types";
import ProductImage from "./ProductImage";
import Stepper from "./Stepper";

const warningText = (w: CartWarning) => {
  switch (w.type) {
    case "UNAVAILABLE":
      return "Không còn bán. Bạn xóa sản phẩm này để đặt hàng nhé.";
    case "OUT_OF_STOCK":
      return "Đã hết hàng. Bạn xóa sản phẩm này để đặt hàng nhé.";
    case "NOT_ENOUGH_STOCK":
      return `Chỉ còn ${w.available} sản phẩm. Bạn giảm số lượng nhé.`;
    case "PRICE_CHANGED":
      return `Giá đã đổi từ ${formatMoney(w.previousPrice)} thành ${formatMoney(w.currentPrice)}.`;
  }
};

export default function CartLine({ item }: { item: CartItem }) {
  const [quantity, showQuantity] = useOptimistic(item.quantity);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const change = (next: number) =>
    start(async () => {
      showQuantity(next);
      setError(await setQuantity(item.productId, next));
    });
  const canChange = item.stock > 0 && !item.warnings.some((w) => w.type === "UNAVAILABLE");
  const href = `/san-pham/${item.urlName}`;
  return (
    <li className={`flex gap-4 border-b border-line py-5 sm:gap-6 ${quantity === 0 ? "opacity-40" : ""}`}>
      <Link href={href} tabIndex={-1} aria-hidden className="size-24 shrink-0 overflow-hidden rounded-2xl sm:size-32">
        <ProductImage url={item.picture} alt="" sizes="128px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1">
          <Link href={href} className="text-lg leading-snug break-words underline-offset-4 hover:underline">
            {item.name}
          </Link>
          <p className={`text-lg font-semibold tabular-nums ${pending ? "opacity-50" : ""}`}>
            {formatMoney(item.unitPrice * quantity)}
          </p>
        </div>
        {(quantity > 1 || item.unitPrice < item.basePrice) && (
          <p className="text-muted">
            {formatMoney(item.unitPrice)}
            {item.unitPrice < item.basePrice && <s className="ml-2 text-sm">{formatMoney(item.basePrice)}</s>}
          </p>
        )}
        {item.warnings.map((w) => (
          <p key={w.type} className={w.type === "PRICE_CHANGED" ? "text-muted" : "font-medium text-low"}>
            {warningText(w)}
          </p>
        ))}
        <p role="status" className="font-medium text-low empty:hidden">
          {error}
        </p>
        <div className="mt-auto flex items-center gap-4 pt-2">
          {canChange && (
            <Stepper
              small
              value={quantity}
              max={Math.min(item.stock, 100)}
              onChange={change}
              label={`Số lượng ${item.name}`}
            />
          )}
          <button
            type="button"
            onClick={() => change(0)}
            aria-label={`Xóa ${item.name}`}
            className="py-2 text-muted underline underline-offset-4 hover:text-ink"
          >
            Xóa
          </button>
        </div>
      </div>
    </li>
  );
}
