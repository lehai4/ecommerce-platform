import { Suspense } from "react";
import { getCategories } from "@/lib/api";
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
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 pt-3 pb-1 sm:flex-nowrap">
        <Logo />
        <div className="w-full sm:max-w-md">
          <Suspense fallback={<div className="h-11 rounded-full bg-surface" />}>
            <SearchForm />
          </Suspense>
        </div>
      </div>
      <nav aria-label="Danh mục" className="wrap">
        <ul className="-mx-4 flex gap-6 overflow-x-auto px-4 text-[15px] font-medium whitespace-nowrap scrollbar-none sm:mx-0 sm:px-0">
          {[
            { hrefs: ["/san-pham"], name: "Tất cả" },
            ...categories.map((c) => ({ hrefs: pagesOf(c), name: c.name })),
          ].map((c) => (
            <li key={c.hrefs[0]}>
              <NavLink hrefs={c.hrefs}>{c.name}</NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
