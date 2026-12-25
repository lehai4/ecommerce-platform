export type Product = {
  id: string;
  name: string;
  urlName: string;
  picture: string | null;
  sku: string | null;
  /** Whole VND, sent as text by the API */
  basePrice: string;
  discountPercentage: number;
  salePrice: string;
  stock: number;
  soldCount: number;
  ratingAverage: number;
  ratingCount: number;
  description: string | null;
  updatedAt: string;
  categories: { id: string; name: string; slug: string }[];
  images: { id: string; url: string; position: number }[];
};

export type Page<T> = { data: T[]; total: number; page: number; offset: number };

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  /** Products on sale in this category, without those below it */
  activeCount: number;
  children: Category[];
};

export type Review = {
  id: string;
  rating: number;
  comment: string | null;
  reply: string | null;
  createdAt: string;
  author: string;
};

export type ReviewPage = Page<Review> & {
  summary: {
    average: number;
    count: number;
    distribution: { rating: number; count: number }[];
  };
};
