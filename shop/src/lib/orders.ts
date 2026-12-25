import type { OrderStatus } from "./types";

export const ORDER_STATUS: Record<OrderStatus, { label: string; slug: string; color: string }> = {
  PENDING: { label: "Chờ xác nhận", slug: "cho-xac-nhan", color: "bg-yellow" },
  CONFIRMED: { label: "Đã xác nhận", slug: "da-xac-nhan", color: "bg-sky" },
  SHIPPING: { label: "Đang giao", slug: "dang-giao", color: "bg-lilac" },
  DELIVERED: { label: "Đã giao", slug: "da-giao", color: "bg-mint" },
  CANCELLED: { label: "Đã hủy", slug: "da-huy", color: "bg-line" },
};
