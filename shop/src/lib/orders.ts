import type { OrderStatus } from "./types";

export const ORDER_STATUS: Record<OrderStatus, { label: string; color: string }> = {
  PENDING: { label: "Chờ xác nhận", color: "bg-yellow" },
  CONFIRMED: { label: "Đã xác nhận", color: "bg-sky" },
  SHIPPING: { label: "Đang giao", color: "bg-lilac" },
  DELIVERED: { label: "Đã giao", color: "bg-mint" },
  CANCELLED: { label: "Đã hủy", color: "bg-line" },
};
