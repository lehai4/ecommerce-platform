import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CancelOrder from "@/components/CancelOrder";
import CopyButton from "@/components/CopyButton";
import OrderProgress from "@/components/OrderProgress";
import ProductImage from "@/components/ProductImage";
import Totals from "@/components/Totals";
import { ArrowIcon } from "@/components/icons";
import { formatDate, formatMoney } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/orders";
import { ApiError, call, requireSignIn } from "@/lib/session";
import type { MyReview, Order, Payment, ToReview } from "@/lib/types";

export const metadata: Metadata = { title: "Đơn hàng", robots: { index: false } };

/** Guests open their order with the token in the address, customers with their account */
async function getOrder(id: string, token?: string): Promise<{ order: Order; payment: Payment }> {
  const path = encodeURIComponent(id);
  if (token) return call(`/order/guest/${path}`, { headers: { "X-Order-Token": token } });
  const [order, payment] = await Promise.all([
    call<Order>(`/order/${path}`),
    call<Payment>(`/order/${path}/payment`),
  ]);
  return { order, payment };
}

const TITLES = {
  PENDING: "Đã nhận đơn, cảm ơn bạn!",
  CONFIRMED: "Shop đang chuẩn bị hàng",
  SHIPPING: "Hàng đang trên đường đến",
  DELIVERED: "Đơn hàng đã giao",
  CANCELLED: "Đơn hàng đã hủy",
} satisfies Record<Order["status"], string>;

function BankTransfer({ bank }: { bank: NonNullable<Payment["bankTransfer"]> }) {
  const rows = [
    { label: "Ngân hàng", value: bank.bankId },
    { label: "Số tài khoản", value: bank.accountNo, copy: bank.accountNo },
    { label: "Chủ tài khoản", value: bank.accountName },
    { label: "Số tiền", value: formatMoney(bank.amount), copy: String(bank.amount) },
    { label: "Nội dung", value: bank.content, copy: bank.content },
  ].filter((r) => r.value);
  return (
    <section className="rounded-[22px] bg-sky p-6 sm:p-8">
      <h2 className="text-2xl">Chuyển khoản để hoàn tất đơn</h2>
      {bank.qrUrl ? (
        <div className="mt-5 flex flex-wrap items-start gap-x-8 gap-y-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bank.qrUrl}
            alt="Mã QR để chuyển khoản"
            width={240}
            height={240}
            className="w-60 rounded-2xl bg-white object-contain max-sm:mx-auto"
          />
          <div className="min-w-0 flex-1 basis-64">
            <p>Quét mã bằng app ngân hàng, hoặc chuyển khoản theo thông tin này:</p>
            <dl className="mt-3">
              {rows.map((r) => (
                <div key={r.label} className="flex min-h-11 items-center gap-3 border-t border-ink/15 py-1.5">
                  <dt className="w-24 shrink-0 text-sm">{r.label}</dt>
                  <dd className="min-w-0 flex-1 font-semibold break-words">{r.value}</dd>
                  {r.copy && <CopyButton text={r.copy} label={r.label.toLowerCase()} />}
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm">Giữ nguyên nội dung để shop biết khoản tiền này là của đơn nào.</p>
          </div>
        </div>
      ) : (
        <p className="mt-2">Shop sẽ gọi cho bạn để gửi thông tin chuyển khoản.</p>
      )}
    </section>
  );
}

export default async function OrderPage({ params, searchParams }: PageProps<"/don-hang/[id]">) {
  const { id } = await params;
  const { ma } = await searchParams;
  const token = typeof ma === "string" ? ma : undefined;
  if (!token) await requireSignIn(`/don-hang/${id}`);

  const { order, payment } = await getOrder(id, token).catch((error) => {
    if (error instanceof ApiError && [400, 404].includes(error.status)) notFound();
    throw error;
  });
  const canReview =
    !token &&
    order.status === "DELIVERED" &&
    (await call<{ reviews: MyReview[]; toReview: ToReview[] }>("/review/mine")).toReview.some(
      (r) => r.orderId === order.id,
    );
  const status = ORDER_STATUS[order.status];
  const transfer = order.paymentMethod === "BANK_TRANSFER";
  const paid = payment.status === "PAID";
  return (
    <div className="wrap pt-3">
      {!token && (
        <Link href="/tai-khoan" className="mb-1 inline-flex items-center gap-2 py-2 underline-offset-4 hover:underline">
          <ArrowIcon width={18} height={18} className="rotate-180" />
          Tất cả đơn hàng
        </Link>
      )}
      <div className={`rounded-[22px] px-6 py-8 sm:p-10 ${status.color}`}>
        <h1 className="text-3xl leading-tight sm:text-5xl">{TITLES[order.status]}</h1>
        <p className="mt-2 sm:text-lg">
          Đơn <strong className="font-semibold">{order.code}</strong>, đặt ngày {formatDate(order.createdAt)}.
          {order.status === "PENDING" && " Shop sẽ gọi cho bạn để xác nhận."}
        </p>
      </div>
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_400px] lg:gap-14">
        <div className="grid grid-cols-1 gap-8">
          {payment.bankTransfer && payment.status === "UNPAID" && order.status !== "CANCELLED" && (
            <BankTransfer bank={payment.bankTransfer} />
          )}
          <OrderProgress order={order} />
          {canReview && (
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-lime p-6">
              <p className="text-lg font-medium">Bạn thấy sản phẩm thế nào?</p>
              <Link href="/tai-khoan/danh-gia" className="pill">
                Viết đánh giá
              </Link>
            </section>
          )}
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-[auto_1fr] [&_dt]:text-muted max-sm:[&_dt]:-mb-4">
            <dt>Giao đến</dt>
            <dd className="min-w-0 break-words">
              <span className="font-medium">
                {order.customerName}, {order.phone}
              </span>
              <br />
              {order.shippingAddress}
            </dd>
            <dt>Thanh toán</dt>
            <dd>
              {transfer ? "Chuyển khoản ngân hàng" : "Trả tiền khi nhận hàng"}
              {paid && ", đã thanh toán"}
              {paid && order.status === "CANCELLED" && ". Shop sẽ liên hệ để hoàn tiền."}
              {payment.status === "REFUNDED" && ", đã hoàn tiền"}
            </dd>
            {order.note && (
              <>
                <dt>Ghi chú</dt>
                <dd className="min-w-0 break-words whitespace-pre-line">{order.note}</dd>
              </>
            )}
          </dl>
          <CancelOrder id={order.id} token={token} pending={order.status === "PENDING"} />
          {token && (
            <p className="text-muted">
              Bạn lưu lại đường dẫn của trang này để xem đơn sau. Ai có đường dẫn cũng xem được đơn, nên đừng gửi cho
              người lạ nhé.
            </p>
          )}
        </div>
        <section aria-label="Sản phẩm trong đơn" className="rounded-[22px] bg-soft p-6">
          <ul className="mb-5 grid gap-4">
            {order.items.map((i) => (
              <li key={i.id} className="flex gap-3">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-white">
                  <ProductImage url={i.productPicture} alt="" sizes="64px" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 leading-snug break-words">{i.productName}</p>
                  <p className="text-sm text-muted">Số lượng: {i.quantity}</p>
                </div>
                <p className="font-medium tabular-nums">{formatMoney(i.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <div className="border-t border-line pt-5">
            <Totals {...order} />
          </div>
          <Link href="/san-pham" className="pill mt-5 h-14 w-full justify-center text-lg">
            Mua thêm
          </Link>
        </section>
      </div>
    </div>
  );
}
