"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/actions/account";
import { explain } from "@/lib/errors";
import { PROVINCES } from "@/lib/provinces";
import { call, isSignedIn } from "@/lib/session";
import type { Address, Cart, Order } from "@/lib/types";

const FIELDS = ["address", "name", "phone", "street", "ward", "province", "note", "payment"] as const;
const PHONE = /^(0|\+84)\d{9,10}$/;

type Delivery = { customerName: string; phone: string; shippingAddress: string };

export async function placeOrder(_: FormState, form: FormData): Promise<FormState> {
  const values = Object.fromEntries(FIELDS.map((f) => [f, String(form.get(f) ?? "").trim()])) as Record<
    (typeof FIELDS)[number],
    string
  >;
  const signedIn = await isSignedIn();
  const isNew = !values.address;

  if (isNew) {
    const phone = values.phone.replace(/[\s.\-()]/g, "");
    const errors: Record<string, string> = {};
    if (!values.name || values.name.length > 100) errors.name = "Nhập tên người nhận, tối đa 100 ký tự.";
    if (!PHONE.test(phone)) errors.phone = "Nhập số điện thoại, ví dụ 0901 234 567.";
    if (!values.street || values.street.length > 150) errors.street = "Nhập số nhà và tên đường, tối đa 150 ký tự.";
    if (!values.ward || values.ward.length > 80) errors.ward = "Nhập phường hoặc xã, tối đa 80 ký tự.";
    if (!PROVINCES.includes(values.province)) errors.province = "Chọn tỉnh hoặc thành phố.";
    if (Object.keys(errors).length) return { errors, values };
    values.phone = phone;
  }

  let order: Order & { guestToken: string | null };
  try {
    let delivery: Delivery = {
      customerName: values.name,
      phone: values.phone,
      shippingAddress: [values.street, values.ward, values.province].join(", "),
    };
    if (!isNew) {
      const saved = signedIn && (await call<Address[]>("/address")).find((a) => a.id === values.address);
      if (!saved) {
        refresh();
        return { error: "Địa chỉ này không còn được lưu. Bạn chọn địa chỉ khác nhé.", values: { ...values, address: "" } };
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
        note: values.note.slice(0, 500) || undefined,
        paymentMethod: values.payment === "BANK_TRANSFER" ? "BANK_TRANSFER" : "COD",
      },
    });
    if (signedIn && isNew && form.get("save")) {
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
