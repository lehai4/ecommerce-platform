"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { restoreItem } from "@/actions/cart";
import { formatMoney } from "@/lib/format";
import type { Cart, CartItem } from "@/lib/types";
import CartLine from "./CartLine";
import { CashIcon, PhoneIcon } from "./icons";
import Notice, { primaryButton } from "./Notice";
import Totals from "./Totals";

/** Offers to put the last removed product back */
function Undo({ item, close }: { item: CartItem; close: () => void }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const restore = () =>
    start(async () => {
      const problem = await restoreItem(item.productId, item.quantity);
      if (problem) setError(problem);
      else close();
    });
  return (
    <div className="sticky top-32 z-10 mb-3 flex items-center justify-between gap-4 rounded-2xl bg-ink py-1.5 pr-2 pl-5 text-white lg:top-24">
      <p role="status" className="min-w-0 py-2">
        {error ?? (
          <>
            Đã xóa <span className="font-medium">{item.name}</span>.
          </>
        )}
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={error ? close : restore}
        className="h-11 shrink-0 rounded-xl px-4 font-semibold text-yellow hover:bg-white/15 disabled:opacity-50"
      >
        {error ? "Đóng" : "Hoàn tác"}
      </button>
    </div>
  );
}

export default function CartView({ cart }: { cart: Cart }) {
  const [removed, setRemoved] = useState<CartItem>();
  const undo = removed && !cart.items.some((i) => i.productId === removed.productId) && (
    <Undo key={removed.productId} item={removed} close={() => setRemoved(undefined)} />
  );
  if (cart.items.length === 0) {
    return (
      <>
        {undo && <div className="wrap pt-4">{undo}</div>}
        <Notice title="Giỏ hàng đang trống" text="Chọn vài món bạn thích rồi quay lại đây nhé.">
          <Link href="/san-pham" className={primaryButton}>
            Xem sản phẩm
          </Link>
        </Notice>
      </>
    );
  }
  const checkout = (
    <Link href="/thanh-toan" className="pill h-14 justify-center px-8 text-lg">
      Đặt hàng
    </Link>
  );
  return (
    <div className="wrap pt-5 sm:pt-8">
      <h1 className="flex flex-wrap items-baseline gap-x-3 text-3xl sm:text-5xl">
        Giỏ hàng
        <span className="text-lg font-normal tracking-normal text-muted sm:text-xl">{cart.itemCount} sản phẩm</span>
      </h1>
      <div className="mt-5 grid grid-cols-1 items-start gap-6 sm:mt-7 lg:grid-cols-[1fr_390px] lg:gap-8">
        <div>
          {undo}
          <ul className="grid grid-cols-1 gap-3">
            {cart.items.map((item) => (
              <CartLine key={item.productId} item={item} onRemoved={setRemoved} />
            ))}
          </ul>
        </div>
        <section aria-label="Tổng tiền" className="lg:sticky lg:top-24">
          <div className="rounded-[22px] bg-yellow p-6 [&_dt]:text-ink">
            {/* Products that cannot be bought are not in the total */}
            {cart.total > 0 && <Totals {...cart} />}
            {cart.discountTotal > 0 && (
              <p className="mt-4 rounded-xl bg-white/60 px-4 py-2.5 font-medium">
                Bạn tiết kiệm được {formatMoney(cart.discountTotal)}
              </p>
            )}
            {cart.canCheckout ? (
              <div className="mt-5 grid max-lg:hidden">{checkout}</div>
            ) : (
              <p className="rounded-xl bg-white px-4 not-first:mt-4 py-3 font-medium text-low">
                Có sản phẩm chưa mua được. Bạn sửa các dòng báo đỏ rồi đặt hàng nhé.
              </p>
            )}
          </div>
          <ul className="mt-5 grid gap-3 px-1">
            <li className="flex items-center gap-3">
              <CashIcon className="shrink-0" /> Có thể trả tiền khi nhận hàng
            </li>
            <li className="flex items-center gap-3">
              <PhoneIcon className="shrink-0" /> Shop gọi xác nhận trước khi giao
            </li>
          </ul>
        </section>
      </div>
      {cart.canCheckout && (
        // Stays at the bottom of the screen until the totals are reached
        <div className="sticky bottom-0 z-10 -mx-4 mt-5 flex items-center justify-between gap-4 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6 lg:hidden">
          <p className="leading-tight">
            <span className="block text-sm text-muted">Tổng cộng</span>
            <span className="text-xl font-semibold tabular-nums">{formatMoney(cart.total)}</span>
          </p>
          {checkout}
        </div>
      )}
    </div>
  );
}
