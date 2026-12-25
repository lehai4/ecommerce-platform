import type { ProductQuery } from "./api";

export const PAGE_SIZE = 20;

/** Discounted products, biggest discount first */
export const SALE_HREF = "/san-pham?giam-gia=1&sap-xep=giam-nhieu";

export const SORTS = [
  { value: "moi-nhat", label: "Mới nhất", api: "newest" },
  { value: "ban-chay", label: "Bán chạy", api: "best_selling" },
  { value: "gia-tang", label: "Giá thấp đến cao", api: "price_asc" },
  { value: "gia-giam", label: "Giá cao đến thấp", api: "price_desc" },
  { value: "giam-nhieu", label: "Giảm nhiều", api: "discount_desc" },
  { value: "danh-gia", label: "Đánh giá cao", api: "rating_desc" },
] as const;

export const PRICE_RANGES = [
  { label: "Dưới 200.000 ₫", max: 200_000 },
  { label: "200.000 – 500.000 ₫", min: 200_000, max: 500_000 },
  { label: "500.000 – 1.000.000 ₫", min: 500_000, max: 1_000_000 },
  { label: "Trên 1.000.000 ₫", min: 1_000_000 },
] as { label: string; min?: number; max?: number }[];

/** What the visitor chose, as kept in the address bar */
export type Filters = {
  q?: string;
  min?: number;
  max?: number;
  rating?: number;
  inStock?: true;
  onSale?: true;
  sort: (typeof SORTS)[number]["value"];
  page: number;
};

export type SearchParams = Record<string, string | string[] | undefined>;

/** Whole number inside the limits, or undefined for anything else */
export const toInt = (value: unknown, min: number, max: number) => {
  if (typeof value !== "string" || !/^\d{1,12}$/.test(value)) return undefined;
  const n = Number(value);
  return n >= min && n <= max ? n : undefined;
};

/** Anything unreadable is ignored: links get cut or edited */
export function readFilters(params: SearchParams): Filters {
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const min = toInt(params["gia-tu"], 1, 1e11);
  const max = toInt(params["gia-den"], 1, 1e11);
  // "from 500 to 200" means between 200 and 500
  const swap = min !== undefined && max !== undefined && min > max;
  return {
    q: q || undefined,
    min: swap ? max : min,
    max: swap ? min : max,
    rating: toInt(params.sao, 1, 5),
    inStock: params["con-hang"] === "1" ? true : undefined,
    onSale: params["giam-gia"] === "1" ? true : undefined,
    sort: SORTS.find((s) => s.value === params["sap-xep"])?.value ?? "moi-nhat",
    page: toInt(params.trang, 1, 10_000) ?? 1,
  };
}

/** Address of the list with some choices changed. Goes back to page 1 unless a page is given. */
export function listingHref(base: string, filters: Filters, change: Partial<Filters> = {}) {
  const f = { ...filters, page: 1, ...change };
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.min) params.set("gia-tu", String(f.min));
  if (f.max) params.set("gia-den", String(f.max));
  if (f.rating) params.set("sao", String(f.rating));
  if (f.inStock) params.set("con-hang", "1");
  if (f.onSale) params.set("giam-gia", "1");
  if (f.sort !== "moi-nhat") params.set("sap-xep", f.sort);
  if (f.page > 1) params.set("trang", String(f.page));
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export const toQuery = (f: Filters, category?: string): ProductQuery => ({
  productName: f.q,
  category,
  minPrice: f.min,
  maxPrice: f.max,
  minRating: f.rating,
  inStock: f.inStock,
  onSale: f.onSale,
  sort: SORTS.find((s) => s.value === f.sort)?.api,
  page: f.page,
  offset: PAGE_SIZE,
});
