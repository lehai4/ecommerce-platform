"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/tai-khoan", name: "Đơn hàng" },
  { href: "/tai-khoan/danh-gia", name: "Đánh giá" },
  { href: "/tai-khoan/dia-chi", name: "Địa chỉ" },
  { href: "/tai-khoan/thong-tin", name: "Thông tin" },
];

export default function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Tài khoản" className="-mx-4 mt-5 sm:mx-0">
      <ul className="flex gap-1 overflow-x-auto px-4 whitespace-nowrap scrollbar-none sm:px-0">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              aria-current={path === l.href ? "page" : undefined}
              className={`block rounded-full px-4 py-2.5 font-medium ${path === l.href ? "bg-ink text-white" : "hover:bg-soft"}`}
            >
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
