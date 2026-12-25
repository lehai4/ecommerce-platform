import Link from "next/link";
import type { ReactNode } from "react";
import { getProducts } from "@/lib/api";
import { formatMoney, formatNumber } from "@/lib/format";
import { type Filters, listingHref, PAGE_SIZE, PRICE_RANGES, SORTS, toQuery } from "@/lib/listing";
import type { Category } from "@/lib/types";
import FilterPanel from "./FilterPanel";
import { CheckIcon, CloseIcon } from "./icons";
import Pagination from "./Pagination";
import PriceForm from "./PriceForm";
import { ProductGrid } from "./ProductCard";
import SortSelect from "./SortSelect";

const FilterLink = ({ href, active, children }: { href: string; active: boolean; children: ReactNode }) => (
  <li>
    <Link
      href={href}
      scroll={false}
      aria-current={active || undefined}
      className={`flex items-center gap-2.5 py-1.5 underline-offset-4 hover:underline ${active ? "font-semibold" : ""}`}
    >
      <span className={`grid size-5 shrink-0 place-items-center rounded-md border ${active ? "border-ink bg-ink text-white" : "border-[#b9b2aa] bg-white"}`}>
        {active && <CheckIcon width={14} height={14} strokeWidth={3} />}
      </span>
      {children}
    </Link>
  </li>
);

const FilterGroup = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="text-lg">{title}</h2>
    {children}
  </section>
);

const priceLabel = ({ min, max }: Filters) =>
  min && max
    ? `${formatMoney(min)} – ${formatMoney(max)}`
    : min
      ? `Từ ${formatMoney(min)}`
      : `Đến ${formatMoney(max!)}`;

/** Products with search, filters, order and pages. Every choice is a link, so it can be shared. */
export default async function Listing({
  base,
  filters,
  category,
  subcategories,
}: {
  base: string;
  filters: Filters;
  /** Slug, when showing one category */
  category?: string;
  subcategories: Category[];
}) {
  const { data, total } = await getProducts(toQuery(filters, category));
  const pages = Math.ceil(total / PAGE_SIZE);
  const href = (change: Partial<Filters>) => listingHref(base, filters, change);

  const chips = [
    filters.q && { label: `“${filters.q}”`, href: href({ q: undefined }) },
    (filters.min || filters.max) && {
      label: priceLabel(filters),
      href: href({ min: undefined, max: undefined }),
    },
    filters.rating && { label: `Từ ${filters.rating} sao`, href: href({ rating: undefined }) },
    filters.onSale && { label: "Đang giảm giá", href: href({ onSale: undefined }) },
    filters.inStock && { label: "Còn hàng", href: href({ inStock: undefined }) },
  ].filter((c) => !!c);

  const keep = [...new URLSearchParams(href({ min: undefined, max: undefined }).split("?")[1] ?? "")];

  return (
    <div className="mt-5 gap-10 sm:mt-7 lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
      <div className="mb-3 flex items-start justify-between gap-3 max-lg:flex-wrap lg:block">
        <div className="max-lg:contents">
          <FilterPanel active={chips.length}>
            <div className="space-y-7">
              {subcategories.length > 0 && (
                <FilterGroup title="Danh mục">
                  <ul className="mt-2">
                    {subcategories.map((c) => (
                      <li key={c.id}>
                        <Link href={`/danh-muc/${c.slug}`} className="block py-1.5 underline-offset-4 hover:underline">
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </FilterGroup>
              )}
              <FilterGroup title="Giá">
                <ul className="mt-2">
                  {PRICE_RANGES.map(({ label, min, max }) => {
                    const active = filters.min === min && filters.max === max;
                    return (
                      <FilterLink
                        key={label}
                        active={active}
                        href={href(active ? { min: undefined, max: undefined } : { min, max })}
                      >
                        {label}
                      </FilterLink>
                    );
                  })}
                </ul>
                <PriceForm
                  key={`${filters.min}-${filters.max}`}
                  action={base}
                  keep={keep}
                  min={filters.min}
                  max={filters.max}
                />
              </FilterGroup>
              <FilterGroup title="Đánh giá">
                <ul className="mt-2">
                  {[4, 3].map((n) => (
                    <FilterLink
                      key={n}
                      active={filters.rating === n}
                      href={href({ rating: filters.rating === n ? undefined : n })}
                    >
                      Từ {n} sao
                    </FilterLink>
                  ))}
                </ul>
              </FilterGroup>
              <FilterGroup title="Tình trạng">
                <ul className="mt-2">
                  <FilterLink
                    active={!!filters.onSale}
                    href={href({ onSale: filters.onSale ? undefined : true })}
                  >
                    Đang giảm giá
                  </FilterLink>
                  <FilterLink
                    active={!!filters.inStock}
                    href={href({ inStock: filters.inStock ? undefined : true })}
                  >
                    Chỉ hiện hàng còn
                  </FilterLink>
                </ul>
              </FilterGroup>
            </div>
          </FilterPanel>
        </div>
        <div className="lg:hidden">
          <SortSelect value={href({})} options={SORTS.map((s) => ({ label: s.label, href: href({ sort: s.value }) }))} />
        </div>
      </div>

      <section aria-label="Sản phẩm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-1 text-muted">{formatNumber(total)} sản phẩm</p>
            {chips.map((c) => (
              <Link
                key={c.label}
                href={c.href}
                scroll={false}
                className="flex items-center gap-1.5 rounded-full bg-lime py-1.5 pr-2.5 pl-3.5 text-sm font-medium hover:bg-[#c6e740]"
              >
                <span className="sr-only">Bỏ lọc </span>
                {c.label}
                <CloseIcon width={14} height={14} strokeWidth={2.5} />
              </Link>
            ))}
          </div>
          <ul aria-label="Sắp xếp" className="flex gap-0.5 text-[15px] max-lg:hidden">
            {SORTS.map((s) => (
              <li key={s.value}>
                <Link
                  href={href({ sort: s.value })}
                  scroll={false}
                  aria-current={s.value === filters.sort || undefined}
                  className={`flex h-10 items-center rounded-full px-3.5 ${s.value === filters.sort ? "bg-ink text-white" : "hover:bg-soft"}`}
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {data.length > 0 ? (
          <>
            <ProductGrid products={data} eager={4} narrow />
            <Pagination page={filters.page} pages={pages} href={(page) => href({ page })} label="Các trang sản phẩm" />
          </>
        ) : (
          <div className="rounded-[22px] bg-soft px-6 py-16 text-center">
            <p className="text-lg font-semibold">
              {total > 0 ? "Trang này không có sản phẩm" : "Không tìm thấy sản phẩm phù hợp"}
            </p>
            <p className="mt-1 text-muted">
              {total > 0
                ? `Danh sách chỉ có ${pages} trang.`
                : chips.length > 0
                  ? "Thử từ khóa ngắn hơn hoặc bỏ bớt bộ lọc."
                  : "Danh mục này chưa có hàng."}
            </p>
            <Link
              href={total > 0 ? href({}) : chips.length > 0 ? base : "/san-pham"}
              className="pill mt-5"
            >
              {total > 0 ? "Về trang đầu" : chips.length > 0 ? "Bỏ tất cả bộ lọc" : "Xem tất cả sản phẩm"}
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
