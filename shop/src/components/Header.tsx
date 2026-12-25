import { Suspense } from "react";
import { getCategories } from "@/lib/api";
import { SALE_HREF } from "@/lib/listing";
import type { Category } from "@/lib/types";
import Logo from "./Logo";
import NavLink from "./NavLink";
import SearchForm from "./SearchForm";

/** Its own page and those of the categories below it */
const pagesOf = (c: Category): string[] => [`/danh-muc/${c.slug}`, ...c.children.flatMap(pagesOf)];

export default async function Header() {
  // The page itself reports the problem when the API is down
  const categories = await getCategories().catch(() => []);
  return (
    <header className="sticky top-0 z-30 bg-white">
      <div className="wrap flex flex-wrap items-center gap-x-4 pt-3 lg:flex-nowrap lg:gap-x-6 lg:py-4">
        <Logo />
        <div className="min-w-0 flex-1 lg:order-last lg:max-w-72 lg:flex-none lg:basis-72">
          <Suspense fallback={<div className="h-12 rounded-full bg-soft" />}>
            <SearchForm />
          </Suspense>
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
