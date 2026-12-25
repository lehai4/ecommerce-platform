import { formatMoney } from "@/lib/format";

/** Amounts of a cart or an order */
export default function Totals({
  subtotal,
  discountTotal,
  total,
}: {
  subtotal: string | number;
  discountTotal: string | number;
  total: string | number;
}) {
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-y-2 tabular-nums">
      {Number(discountTotal) > 0 && (
        <>
          <dt className="text-muted">Tạm tính</dt>
          <dd className="text-right">{formatMoney(subtotal)}</dd>
          <dt className="text-muted">Giảm giá</dt>
          <dd className="text-right">−{formatMoney(discountTotal)}</dd>
        </>
      )}
      <dt className="self-end text-lg font-medium">Tổng cộng</dt>
      <dd className="text-right text-2xl font-semibold tracking-tight">{formatMoney(total)}</dd>
    </dl>
  );
}
