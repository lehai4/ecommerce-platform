"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { setQuantity } from "@/actions/cart";
import { formatMoney } from "@/lib/format";
import type { CartItem, CartWarning } from "@/lib/types";
import { TrashIcon } from "./icons";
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

export default function CartLine({ item, onRemoved }: { item: CartItem; onRemoved: (item: CartItem) => void }) {
  const [quantity, showQuantity] = useOptimistic(item.quantity);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const change = (next: number) =>
    start(async () => {
      showQuantity(next);
      const problem = await setQuantity(item.productId, next);
      setError(problem);
      if (next === 0 && !problem) onRemoved(item);
    });
  const canChange = item.stock > 0 && !item.warnings.some((w) => w.type === "UNAVAILABLE");
  const href = `/san-pham/${item.urlName}`;
  const discounted = item.unitPrice < item.basePrice;
  const blocked = item.warnings.some((w) => w.type !== "PRICE_CHANGED");
  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 rounded-[22px] border p-3 transition-opacity sm:grid-rows-[1fr_auto] sm:gap-x-5 sm:p-4 ${blocked ? "border-low" : "border-line"} ${quantity === 0 ? "opacity-40" : ""}`}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="relative size-24 overflow-hidden rounded-2xl bg-soft sm:row-span-2 sm:size-36"
      >
        <ProductImage url={item.picture} alt="" sizes="144px" />
        {discounted && (
          <span className="absolute top-2 left-2 rounded-full bg-lime px-2 text-sm leading-6 font-semibold">
            −{item.discountPercentage}%
          </span>
        )}
      </Link>
      <div>
        <div className="flex items-start gap-2">
          <Link
            href={href}
            className="min-w-0 flex-1 pt-1 text-lg leading-snug font-medium break-words underline-offset-4 hover:underline sm:text-xl"
          >
            {item.name}
          </Link>
          <button
            type="button"
            onClick={() => change(0)}
            aria-label={`Xóa ${item.name}`}
            title="Xóa"
            className="-mt-0.5 -mr-0.5 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-soft hover:text-ink"
          >
            <TrashIcon />
          </button>
        </div>
        <p className="text-muted">
          {formatMoney(item.unitPrice)}
          {discounted && <s className="ml-2 text-sm">{formatMoney(item.basePrice)}</s>}
        </p>
        {item.warnings.map((w) => (
          <p key={w.type} className={`mt-1 ${w.type === "PRICE_CHANGED" ? "text-muted" : "font-medium text-low"}`}>
            {warningText(w)}
          </p>
        ))}
        <p role="status" className="mt-1 font-medium text-low empty:hidden">
          {error}
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 pt-3 max-sm:col-span-2">
        {canChange && (
          <Stepper
            small
            value={quantity}
            max={Math.min(item.stock, 100)}
            onChange={change}
            label={`Số lượng ${item.name}`}
          />
        )}
        <p className={`ml-auto text-lg font-semibold tabular-nums sm:text-xl ${pending ? "opacity-50" : ""}`}>
          {formatMoney(item.unitPrice * quantity)}
        </p>
      </div>
    </li>
  );
}
