import type { Metadata } from "next";
import CartView from "@/components/CartView";
import { ProductGrid } from "@/components/ProductCard";
import { getProducts } from "@/lib/api";
import { getCart } from "@/lib/session";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false } };

export default async function CartPage() {
  const [cart, popular] = await Promise.all([
    getCart(),
    // The cart still works without suggestions
    getProducts({ sort: "best_selling", inStock: true, offset: 12 }).catch(() => null),
  ]);
  const more = popular?.data.filter((p) => !cart.items.some((i) => i.productId === p.id)).slice(0, 4) ?? [];
  return (
    <>
      <CartView cart={cart} />
      {more.length > 0 && (
        <section className="wrap mt-14 sm:mt-20">
          <h2 className="mb-5 text-[26px] sm:mb-6 sm:text-4xl">Nhiều người mua</h2>
          <ProductGrid products={more} />
        </section>
      )}
    </>
  );
}
