import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/actions/account";
import { formatDate, formatMoney } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/orders";
import { call, requireSignIn } from "@/lib/session";
import type { OrderSummary, Page, User } from "@/lib/types";

export const metadata: Metadata = { title: "Tài khoản", robots: { index: false } };

export default async function AccountPage() {
  await requireSignIn("/tai-khoan");
  const [user, orders] = await Promise.all([call<User>("/user"), call<Page<OrderSummary>>("/order?offset=5")]);
  return (
    <div className="wrap pt-3">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5 rounded-[22px] bg-sky px-6 py-8 sm:p-10">
        <div className="min-w-0">
          <h1 className="text-3xl leading-tight break-words sm:text-5xl">Chào {user.name || "bạn"}</h1>
          <p className="mt-2 break-all sm:text-lg">{user.email}</p>
        </div>
        <form action={logout}>
          <button className="pill">Đăng xuất</button>
        </form>
      </div>
      <section className="mt-12">
        <h2 className="text-[26px] sm:text-4xl">Đơn hàng gần đây</h2>
        {orders.data.length === 0 ? (
          <p className="mt-4 text-lg text-muted">
            Bạn chưa đặt đơn nào.{" "}
            <Link href="/san-pham" className="text-ink underline underline-offset-4 hover:no-underline">
              Xem sản phẩm
            </Link>
          </p>
        ) : (
          <ul className="mt-5 border-t border-line">
            {orders.data.map((o) => (
              <li key={o.id} className="border-b border-line">
                <Link
                  href={`/don-hang/${o.id}`}
                  className="flex flex-wrap items-center gap-x-6 gap-y-1.5 py-4 hover:bg-soft sm:px-3"
                >
                  <span className="font-medium">{o.code}</span>
                  <span className="text-muted">
                    {formatDate(o.createdAt)}, {o._count.items} sản phẩm
                  </span>
                  <span className={`rounded-full px-3 py-1 text-sm font-medium sm:ml-auto ${ORDER_STATUS[o.status].color}`}>
                    {ORDER_STATUS[o.status].label}
                  </span>
                  <span className="ml-auto text-lg font-semibold tabular-nums sm:ml-0 sm:w-36 sm:text-right">
                    {formatMoney(o.total)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
