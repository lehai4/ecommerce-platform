"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PinIcon, ReceiptIcon, StarIcon, UserIcon } from "./icons";

const LINKS = [
  { href: "/tai-khoan", name: "Đơn hàng", Icon: ReceiptIcon },
  { href: "/tai-khoan/danh-gia", name: "Đánh giá", Icon: StarIcon },
  { href: "/tai-khoan/dia-chi", name: "Địa chỉ", Icon: PinIcon },
  { href: "/tai-khoan/thong-tin", name: "Thông tin", Icon: UserIcon },
];

/** Four equal tabs on phones, a list next to the page on large screens */
export default function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Tài khoản">
      <ul className="grid grid-cols-4 gap-1 lg:grid-cols-1">
        {LINKS.map(({ href, name, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={path === href ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 text-sm font-medium lg:flex-row lg:gap-3 lg:px-4 lg:py-3 lg:text-base ${path === href ? "bg-ink text-white" : "hover:bg-soft"}`}
            >
              <Icon width={22} height={22} />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
