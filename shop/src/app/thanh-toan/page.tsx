import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";
import { call, getCart, isSignedIn } from "@/lib/session";
import type { Address, PaymentMethod, User } from "@/lib/types";

export const metadata: Metadata = { title: "Đặt hàng", robots: { index: false } };

export default async function CheckoutPage() {
  const cart = await getCart();
  // The cart page explains what is wrong
  if (!cart.canCheckout) redirect("/gio-hang");
  const signedIn = await isSignedIn();
  const [methods, addresses, user] = await Promise.all([
    call<{ method: PaymentMethod; available: boolean }[]>("/order/payment-methods"),
    signedIn ? call<Address[]>("/address") : [],
    signedIn ? call<User>("/user") : null,
  ]);
  return (
    <div className="wrap pt-6 sm:pt-10">
      <h1 className="text-3xl sm:text-5xl">Đặt hàng</h1>
      {!signedIn && (
        <p className="mt-3 text-lg">
          Bạn có thể đặt hàng không cần tài khoản, hoặc{" "}
          <Link
            href="/dang-nhap?tiep=/thanh-toan"
            className="font-medium underline underline-offset-4 hover:no-underline"
          >
            đăng nhập
          </Link>{" "}
          để dùng địa chỉ đã lưu.
        </p>
      )}
      <CheckoutForm
        cart={cart}
        addresses={addresses}
        methods={methods.filter((m) => m.available).map((m) => m.method)}
        signedIn={signedIn}
        name={user?.name ?? ""}
      />
    </div>
  );
}
