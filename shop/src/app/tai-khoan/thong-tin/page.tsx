import type { Metadata } from "next";
import Link from "next/link";
import ProfileDetails from "@/components/ProfileForms";
import { formatDate } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/orders";
import { call, getUser, requireSignIn } from "@/lib/session";
import type { Address, OrderSummary, Page, ToReview } from "@/lib/types";

export const metadata: Metadata = { title: "Thông tin cá nhân", robots: { index: false } };

const countOrders = async (status?: string) =>
  (await call<Page<OrderSummary>>(`/order?offset=1${status ? `&status=${status}` : ""}`)).total;

export default async function ProfilePage() {
  await requireSignIn("/tai-khoan/thong-tin");
  const [user, orders, shipping, reviews, addresses] = await Promise.all([
    getUser(),
    countOrders(),
    countOrders("SHIPPING"),
    call<{ toReview: ToReview[] }>("/review/mine"),
    call<Address[]>("/address"),
  ]);
  const tiles = [
    { count: orders, text: "đơn đã đặt", href: "/tai-khoan", color: "bg-yellow" },
    {
      count: shipping,
      text: "đơn đang giao",
      href: `/tai-khoan?trang-thai=${ORDER_STATUS.SHIPPING.slug}`,
      color: "bg-lilac",
    },
    { count: reviews.toReview.length, text: "món chờ đánh giá", href: "/tai-khoan/danh-gia", color: "bg-lime" },
  ];
  return (
    <>
      <h1 className="text-[26px] sm:text-4xl">Thông tin cá nhân</h1>
      <p className="mt-1 text-muted">Khách của shop từ ngày {formatDate(user.createdAt)}</p>
      <ul className="mt-5 mb-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
        {tiles.map((t) => (
          <li key={t.text}>
            <Link
              href={t.href}
              className={`group flex h-full flex-col justify-between gap-3 rounded-[22px] p-4 sm:p-6 ${t.color}`}
            >
              <span className="text-4xl leading-none font-semibold tracking-tight sm:text-5xl">{t.count}</span>
              <span className="leading-snug underline-offset-4 group-hover:underline max-sm:text-sm">{t.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ProfileDetails
        name={user.name ?? ""}
        email={user.email}
        address={(addresses.find((a) => a.isDefault) ?? addresses[0])?.shippingAddress}
      />
    </>
  );
}
