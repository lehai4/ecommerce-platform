"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addToCart } from "@/actions/cart";
import { CheckIcon } from "./icons";
import Stepper from "./Stepper";

export default function AddToCart({ productId, max }: { productId: string; max: number }) {
  const [quantity, setQuantity] = useState(1);
  const [state, action, pending] = useActionState(addToCart, {});
  return (
    <form action={action} className="mt-7">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={quantity} />
      <Stepper value={quantity} max={max} onChange={setQuantity} label="Số lượng" />
      <div className="mt-4 flex flex-wrap gap-3">
        <button disabled={pending} className="pill h-14 flex-1 justify-center px-7 text-lg whitespace-nowrap">
          Thêm vào giỏ
        </button>
        <button
          name="next"
          value="checkout"
          disabled={pending}
          className="pill h-14 flex-1 justify-center bg-yellow px-7 text-lg whitespace-nowrap text-ink hover:bg-[#f5c51f]"
        >
          Mua ngay
        </button>
      </div>
      <div role="status" className="mt-3 min-h-7">
        {!pending && state.error && <p className="font-medium text-low">{state.error}</p>}
        {!pending && state.added && (
          <p className="flex flex-wrap items-center gap-x-2">
            <CheckIcon className="text-ok" strokeWidth={2.5} />
            Đã thêm vào giỏ.
            <Link href="/gio-hang" className="font-medium underline underline-offset-4 hover:no-underline">
              Xem giỏ hàng
            </Link>
          </p>
        )}
      </div>
    </form>
  );
}
