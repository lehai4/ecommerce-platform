import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCategories, getProducts } from "@/lib/api";
import { SITE_URL } from "@/lib/config";
import type { Category } from "@/lib/types";

const PER_PAGE = 100;
/** Search engines read at most 50 000 addresses per file */
const MAX_PAGES = 400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const entry = (path: string, lastModified?: string) => ({
    url: new URL(path, SITE_URL).href,
    lastModified,
  });
  const flat = (list: Category[]): Category[] => list.flatMap((c) => [c, ...flat(c.children)]);

  const products: MetadataRoute.Sitemap = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, total } = await getProducts({ sort: "oldest", page, offset: PER_PAGE });
    products.push(...data.map((p) => entry(`/san-pham/${p.urlName}`, p.updatedAt)));
    if (page * PER_PAGE >= total) break;
  }
  return [
    entry("/"),
    entry("/san-pham"),
    ...flat(await getCategories()).map((c) => entry(`/danh-muc/${c.slug}`)),
    ...products,
  ];
}
