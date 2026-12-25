"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/actions/account";
import { readDelivery } from "@/lib/delivery";
import { explain } from "@/lib/errors";
import { call, isSignedIn } from "@/lib/session";
import type { Address, Cart, Order } from "@/lib/types";

export async function placeOrder(_: FormState, form: FormData): Promise<FormState> {
  const read = readDelivery(form);
  let { delivery } = read;
  const address = String(form.get("address") ?? "");
  const note = String(form.get("note") ?? "").trim();
  const values = { ...read.values, note };
  const signedIn = await isSignedIn();
  if (!address && read.errors) return { errors: read.errors, values };

  let order: Order & { guestToken: string | null };
  try {
    if (address) {
      const saved = signedIn && (await call<Address[]>("/address")).find((a) => a.id === address);
      if (!saved) {
        refresh();
        return { error: "Địa chỉ này không còn được lưu. Bạn chọn địa chỉ khác nhé.", values };
      }
      const { customerName, phone, shippingAddress } = saved;
      delivery = { customerName, phone, shippingAddress };
    }

    // The customer agreed to the amount on the page, not to a newer one
    const cart = await call<Cart>("/cart");
    if (!cart.canCheckout || String(cart.total) !== form.get("total")) {
      refresh();
      return {
        error: cart.canCheckout
          ? "Giỏ hàng hoặc giá vừa thay đổi. Bạn xem lại tổng tiền rồi đặt lại nhé."
          : "Có sản phẩm vừa hết hàng hoặc không đủ số lượng. Bạn xem lại giỏ hàng nhé.",
        values,
      };
    }

    order = await call("/order/checkout", {
      method: "POST",
      body: {
        ...delivery,
        note: note.slice(0, 500) || undefined,
        paymentMethod: form.get("payment") === "BANK_TRANSFER" ? "BANK_TRANSFER" : "COD",
      },
    });
    if (signedIn && !address && form.get("save")) {
      // The order is placed; a full address book must not look like a failure
      await call("/address", { method: "POST", body: delivery }).catch(console.error);
    }
  } catch (error) {
    refresh();
    return { error: explain(error), values };
  }
  refresh();
  redirect(`/don-hang/${order.id}${order.guestToken ? `?ma=${order.guestToken}` : ""}`);
}
