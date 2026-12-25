import type { Metadata } from "next";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import { formatDate, formatMoney } from "@/lib/format";
import { toInt } from "@/lib/listing";
import { ORDER_STATUS } from "@/lib/orders";
import { call, requireSignIn } from "@/lib/session";
import type { OrderStatus, OrderSummary, Page } from "@/lib/types";

export const metadata: Metadata = { title: "Đơn hàng của tôi", robots: { index: false } };

const PAGE_SIZE = 10;
const STATUSES = Object.entries(ORDER_STATUS) as [OrderStatus, (typeof ORDER_STATUS)[OrderStatus]][];

const hrefOf = (slug?: string, page = 1) => {
  const params = new URLSearchParams();
  if (slug) params.set("trang-thai", slug);
  if (page > 1) params.set("trang", String(page));
  const query = params.toString();
  return query ? `/tai-khoan?${query}` : "/tai-khoan";
};

export default async function OrdersPage({ searchParams }: PageProps<"/tai-khoan">) {
  await requireSignIn("/tai-khoan");
  const query = await searchParams;
  const [status, chosen] = STATUSES.find(([, s]) => s.slug === query["trang-thai"]) ?? [];
  const page = toInt(query.trang, 1, 10_000) ?? 1;
  const params = new URLSearchParams({ page: String(page), offset: String(PAGE_SIZE) });
  if (status) params.set("status", status);
  const orders = await call<Page<OrderSummary>>(`/order?${params}`);
  return (
    <>
      <h1 className="text-[26px] sm:text-4xl">Đơn hàng của tôi</h1>
      <nav aria-label="Lọc theo trạng thái" className="-mx-4 mt-4 sm:mx-0">
        <ul className="flex gap-2 overflow-x-auto px-4 whitespace-nowrap scrollbar-none sm:flex-wrap sm:px-0">
          {[{ slug: undefined, label: "Tất cả" }, ...STATUSES.map(([, s]) => s)].map((s) => (
            <li key={s.label}>
              <Link
                href={hrefOf(s.slug)}
                aria-current={s.slug === chosen?.slug ? "true" : undefined}
                className={`block rounded-full border px-4 py-2 text-sm ${s.slug === chosen?.slug ? "border-ink bg-soft font-medium" : "border-line hover:bg-soft"}`}
              >
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {orders.data.length === 0 ? (
        <p className="mt-8 text-lg text-muted">
          {status || page > 1 ? "Không có đơn nào ở mục này." : "Bạn chưa đặt đơn nào."}{" "}
          <Link
            href={status || page > 1 ? "/tai-khoan" : "/san-pham"}
            className="text-ink underline underline-offset-4 hover:no-underline"
          >
            {status || page > 1 ? "Xem tất cả đơn" : "Xem sản phẩm"}
          </Link>
        </p>
      ) : (
        <ul className="mt-5 border-t border-line">
          {orders.data.map((o) => (
            <li key={o.id} className="border-b border-line">
              <Link
                href={`/don-hang/${o.id}`}
                className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1.5 py-4 hover:bg-soft sm:grid-cols-[1fr_auto_9rem] sm:px-3"
              >
                <span>
                  <span className="font-medium">{o.code}</span>
                  <span className="block text-muted">
                    {formatDate(o.createdAt)}, {o._count.items} sản phẩm
                  </span>
                </span>
                <span
                  className={`justify-self-end rounded-full px-3 py-1 text-sm font-medium ${ORDER_STATUS[o.status].color}`}
                >
                  {ORDER_STATUS[o.status].label}
                </span>
                <span className="text-lg font-semibold tabular-nums max-sm:col-span-2 sm:text-right">
                  {formatMoney(o.total)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination
        page={page}
        pages={Math.ceil(orders.total / PAGE_SIZE)}
        href={(n) => hrefOf(chosen?.slug, n)}
        label="Các trang đơn hàng"
      />
    </>
  );
}
