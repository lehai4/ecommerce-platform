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

export type CartWarning =
  | { type: "UNAVAILABLE" }
  | { type: "OUT_OF_STOCK" }
  | { type: "NOT_ENOUGH_STOCK"; available: number }
  | { type: "PRICE_CHANGED"; previousPrice: number; currentPrice: number };

export type CartItem = {
  productId: string;
  name: string;
  urlName: string;
  picture: string | null;
  basePrice: number;
  discountPercentage: number;
  unitPrice: number;
  quantity: number;
  stock: number;
  lineTotal: number;
  warnings: CartWarning[];
};

export type Cart = {
  /** Only for guests */
  token: string | null;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  total: number;
  canCheckout: boolean;
};

export type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPING" | "DELIVERED" | "CANCELLED";
export type PaymentMethod = "COD" | "BANK_TRANSFER";

export type OrderSummary = {
  id: string;
  code: string;
  status: OrderStatus;
  total: string;
  createdAt: string;
  _count: { items: number };
};

export type Order = Omit<OrderSummary, "_count"> & {
  customerName: string;
  phone: string;
  shippingAddress: string;
  note: string | null;
  paymentMethod: PaymentMethod;
  subtotal: string;
  discountTotal: string;
  history: { id: string; status: OrderStatus; createdAt: string }[];
  items: {
    id: string;
    productId: string | null;
    productName: string;
    productPicture: string | null;
    unitPrice: string;
    quantity: number;
    lineTotal: string;
  }[];
};

export type Payment = {
  status: "UNPAID" | "PAID" | "REFUNDED";
  bankTransfer: {
    bankId: string;
    accountNo: string;
    accountName: string;
    amount: number;
    content: string;
    qrUrl: string | null;
  } | null;
};

export type Address = {
  id: string;
  label: string | null;
  customerName: string;
  phone: string;
  shippingAddress: string;
  isDefault: boolean;
};

export type User = { id: string; email: string; name: string | null; createdAt: string };

export type MyReview = {
  id: string;
  productId: string;
  rating: number;
  comment: string | null;
  reply: string | null;
  status: "VISIBLE" | "HIDDEN";
  createdAt: string;
  product: { name: string; urlName: string; picture: string | null };
};

/** Product of a delivered order that the customer has not reviewed */
export type ToReview = {
  orderId: string;
  orderCode: string;
  productId: string;
  productName: string;
  productPicture: string | null;
};
