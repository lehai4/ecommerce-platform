import Link from "next/link";
import { getCategories } from "@/lib/api";
import { SHOP } from "@/lib/config";
import { SALE_HREF } from "@/lib/listing";

const Column = ({ title, links }: { title: string; links: { name: string; href: string }[] }) => (
  <nav aria-label={title}>
    <h2 className="text-lg">{title}</h2>
    <ul className="mt-2">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="block py-1 underline-offset-4 hover:underline">
            {l.name}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

export default async function Footer() {
  const categories = await getCategories().catch(() => []);
  return (
    <footer className="mt-20 bg-yellow">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-16 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-md:col-span-2">
          <Link href="/" className="text-4xl font-bold tracking-tight sm:text-5xl">
            {SHOP.name}
          </Link>
          <p className="mt-3 max-w-xs text-lg">{SHOP.tagline}</p>
        </div>
        <Column
          title="Mua sắm"
          links={[
            { name: "Đang giảm giá", href: SALE_HREF },
            { name: "Bán chạy", href: "/san-pham?sap-xep=ban-chay" },
            { name: "Hàng mới", href: "/san-pham" },
          ]}
        />
        {categories.length > 0 && (
          <Column title="Danh mục" links={categories.map((c) => ({ name: c.name, href: `/danh-muc/${c.slug}` }))} />
        )}
      </div>
    </footer>
  );
}
