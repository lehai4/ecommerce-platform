import Link from "next/link";
import { getCategories } from "@/lib/api";
import { SHOP } from "@/lib/config";
import Logo from "./Logo";

export default async function Footer() {
  const categories = await getCategories().catch(() => []);
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-muted">{SHOP.tagline}</p>
        </div>
        {categories.length > 0 && (
          <nav aria-label="Danh mục ở cuối trang">
            <h2 className="font-semibold">Danh mục</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/danh-muc/${c.slug}`} className="block py-1 text-muted hover:text-brand">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </footer>
  );
}
