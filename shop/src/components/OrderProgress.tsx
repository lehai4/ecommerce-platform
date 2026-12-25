import { formatDateTime } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { CheckIcon, CloseIcon } from "./icons";

const FLOW: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPING", "DELIVERED"];

const STEPS: Record<OrderStatus, string> = {
  PENDING: "Đã đặt hàng",
  CONFIRMED: "Shop xác nhận",
  SHIPPING: "Đang giao",
  DELIVERED: "Đã giao",
  CANCELLED: "Đã hủy",
};

/** Steps of an order with the time each was reached. A cancelled order ends where it was. */
export default function OrderProgress({ order }: { order: Order }) {
  const reached = (s: OrderStatus) => order.history.find((h) => h.status === s)?.createdAt;
  const steps =
    order.status === "CANCELLED" ? [...FLOW.filter(reached), "CANCELLED" as const] : FLOW;
  return (
    <ol aria-label="Tiến trình đơn hàng" className="grid grid-cols-1 sm:auto-cols-fr sm:grid-flow-col">
      {steps.map((step, i) => {
        const time = reached(step);
        const last = i === steps.length - 1;
        const nextDone = !last && !!reached(steps[i + 1]);
        return (
          <li
            key={step}
            aria-current={step === order.status ? "step" : undefined}
            className="relative flex gap-3 pb-6 last:pb-0 sm:flex-col sm:pr-4 sm:pb-0"
          >
            {!last && (
              <span
                aria-hidden
                className={`absolute top-8 bottom-0 left-[15px] w-0.5 sm:top-[15px] sm:right-0 sm:bottom-auto sm:left-8 sm:h-0.5 sm:w-auto ${nextDone ? "bg-ink" : "bg-line"}`}
              />
            )}
            <span
              aria-hidden
              className={`relative grid size-8 shrink-0 place-items-center rounded-full ${time ? "bg-ink text-white" : "border-2 border-line bg-white"}`}
            >
              {time && (step === "CANCELLED" ? <CloseIcon width={16} height={16} strokeWidth={3} /> : <CheckIcon width={16} height={16} strokeWidth={3} />)}
            </span>
            <span className="pt-1 sm:pt-0">
              <span className={`block ${time ? "font-medium" : "text-muted"}`}>{STEPS[step]}</span>
              {time && (
                <time dateTime={time} className="block text-sm text-muted">
                  {formatDateTime(time)}
                </time>
              )}
              {!time && <span className="sr-only">chưa tới</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
