import "server-only";
import { cache } from "react";
import type { Category, Page, Product, ReviewPage } from "./types";

const API_URL = process.env.API_URL || "http://localhost:8070";

type Query = Record<string, string | number | boolean | undefined>;

/**
 * Reads public data. Returns null when the API answers 404.
 * `revalidate`: seconds to keep the answer, 0 for never. `tag`: name to renew it earlier.
 */
async function get<T>(path: string, query: Query = {}, revalidate = 30, tag?: string): Promise<T | null> {
  const url = new URL(path, API_URL);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
  }
  const res = await fetch(url, {
    next: { revalidate, tags: tag ? [tag] : undefined },
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${url.pathname}`);
  return res.json();
}

export type ProductQuery = {
  productName?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: true;
  onSale?: true;
  sort?: string;
  page?: number;
  offset?: number;
};

export const getProducts = async (query: ProductQuery): Promise<Page<Product>> =>
  (await get<Page<Product>>("/product", query)) ?? { data: [], total: 0, page: 1, offset: 0 };

/**
 * Always fresh: Next.js does not store a 404, so with a kept answer the page
 * of a hidden product would stay forever. Read once per request.
 */
export const getProduct = cache((slug: string) =>
  get<Product>(`/product/${encodeURIComponent(slug)}`, {}, 0),
);

export const reviewsTag = (productId: string) => `reviews-${productId}`;

export const getReviews = (productId: string, query: { page: number; rating?: number }) =>
  get<ReviewPage>(`/review/product/${productId}`, { ...query, offset: 5 }, 30, reviewsTag(productId));

/** Number of products in the category and everything below it */
const total = (c: Category): number =>
  c.activeCount + c.children.reduce((sum, child) => sum + total(child), 0);

const withProducts = (list: Category[]): Category[] =>
  list
    .filter((c) => total(c) > 0)
    .map((c) => ({ ...c, children: withProducts(c.children) }));

/** Category tree without the empty ones */
export const getCategories = async (): Promise<Category[]> =>
  withProducts((await get<Category[]>("/category/tree", {}, 60)) ?? []);

/** The category and its parents, from the top level down. Null when unknown. */
export async function getCategoryPath(slug: string): Promise<Category[] | null> {
  const find = (list: Category[], parents: Category[]): Category[] | null => {
    for (const c of list) {
      const path = [...parents, c];
      if (c.slug === slug) return path;
      const found = find(c.children, path);
      if (found) return found;
    }
    return null;
  };
  // Empty categories still have a page
  return find((await get<Category[]>("/category/tree", {}, 60)) ?? [], []);
}
