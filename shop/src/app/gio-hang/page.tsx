import type { Metadata } from "next";
import Link from "next/link";
import CartLine from "@/components/CartLine";
import Notice, { primaryButton } from "@/components/Notice";
import Totals from "@/components/Totals";
import { getCart } from "@/lib/session";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false } };

export default async function CartPage() {
  const cart = await getCart();
  if (cart.items.length === 0) {
    return (
      <Notice title="Giỏ hàng đang trống" text="Chọn vài món bạn thích rồi quay lại đây nhé.">
        <Link href="/san-pham" className={primaryButton}>
          Xem sản phẩm
        </Link>
      </Notice>
    );
  }
  return (
    <div className="wrap pt-6 sm:pt-10">
      <h1 className="text-3xl sm:text-5xl">Giỏ hàng</h1>
      <div className="mt-4 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_380px] lg:gap-14">
        <ul className="border-t border-line">
          {cart.items.map((item) => (
            <CartLine key={item.productId} item={item} />
          ))}
        </ul>
        <section aria-label="Tổng tiền" className="rounded-[22px] bg-soft p-6 lg:sticky lg:top-28">
          <Totals {...cart} />
          {cart.canCheckout ? (
            <Link href="/thanh-toan" className="pill mt-5 h-14 w-full justify-center text-lg">
              Đặt hàng
            </Link>
          ) : (
            <p className="mt-5 font-medium text-low">
              Có sản phẩm chưa mua được. Bạn sửa các dòng báo đỏ rồi đặt hàng nhé.
            </p>
          )}
          <Link href="/san-pham" className="mt-2 block py-2 text-center underline underline-offset-4 hover:no-underline">
            Xem thêm sản phẩm
          </Link>
        </section>
      </div>
    </div>
  );
}
