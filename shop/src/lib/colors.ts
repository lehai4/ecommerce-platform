import type { Category } from "./types";

const COLORS = ["bg-sky", "bg-yellow", "bg-peach", "bg-mint", "bg-lilac", "bg-lime"];

export const flatten = (list: Category[]): Category[] => list.flatMap((c) => [c, ...flatten(c.children)]);

/** Every category keeps its color on all pages */
export const categoryColor = (categories: Category[], slug: string) =>
  COLORS[Math.max(0, flatten(categories).findIndex((c) => c.slug === slug)) % COLORS.length];
