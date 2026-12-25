import Link from "next/link";
import { Suspense } from "react";
import { getCategories } from "@/lib/api";
import { SALE_HREF } from "@/lib/listing";
import { getCart } from "@/lib/session";
import type { Category } from "@/lib/types";
import { BagIcon, UserIcon } from "./icons";
import Logo from "./Logo";
import NavLink from "./NavLink";
import SearchForm from "./SearchForm";

/** Its own page and those of the categories below it */
const pagesOf = (c: Category): string[] => [`/danh-muc/${c.slug}`, ...c.children.flatMap(pagesOf)];

const iconLink = "relative grid size-11 place-items-center rounded-full hover:bg-soft";

export default async function Header() {
  // The page itself reports the problem when the API is down
  const [categories, itemCount] = await Promise.all([
    getCategories().catch(() => []),
    getCart().then(
      (cart) => cart.itemCount,
      () => 0,
    ),
  ]);
  return (
    <header className="sticky top-0 z-30 bg-white">
      <div className="wrap flex flex-wrap items-center gap-x-3 pt-3 lg:flex-nowrap lg:gap-x-6 lg:py-4">
        <Logo />
        <div className="min-w-0 flex-1 lg:order-2 lg:max-w-72 lg:flex-none lg:basis-72">
          <Suspense fallback={<div className="h-12 rounded-full bg-soft" />}>
            <SearchForm />
          </Suspense>
        </div>
        <div className="-mr-2 flex shrink-0 lg:order-3">
          <Link href="/tai-khoan" aria-label="Tài khoản" className={iconLink}>
            <UserIcon width={24} height={24} />
          </Link>
          <Link href="/gio-hang" aria-label={`Giỏ hàng, ${itemCount} sản phẩm`} className={iconLink}>
            <BagIcon width={24} height={24} />
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 min-w-5 rounded-full bg-ink px-1.5 text-center text-xs leading-5 font-semibold text-white">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>
        </div>
        <nav aria-label="Danh mục" className="-mx-4 min-w-0 max-lg:basis-[calc(100%+2rem)] sm:-mx-6 lg:mx-0 lg:flex-1">
          <ul className="flex gap-0.5 overflow-x-auto px-1.5 py-2 whitespace-nowrap scrollbar-none sm:px-3 lg:p-0">
            {[
              { hrefs: ["/san-pham"], name: "Tất cả" },
              { hrefs: [SALE_HREF], name: "Giảm giá" },
              ...categories.map((c) => ({ hrefs: pagesOf(c), name: c.name })),
            ].map((c) => (
              <li key={c.hrefs[0]}>
                <NavLink hrefs={c.hrefs}>{c.name}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
