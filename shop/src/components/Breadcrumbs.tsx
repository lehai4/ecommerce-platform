import Link from "next/link";
import { SITE_URL } from "@/lib/config";
import { ChevronIcon } from "./icons";
import JsonLd from "./JsonLd";

export default function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const all = [{ name: "Trang chủ", href: "/" }, ...items];
  return (
    <nav aria-label="Vị trí trang">
      <ol className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted">
        {all.map((item, i) => (
          <li key={item.href} className="flex items-center gap-1.5">
            {i > 0 && <ChevronIcon width={14} height={14} />}
            {i === all.length - 1 ? (
              <span aria-current="page">{item.name}</span>
            ) : (
              <Link href={item.href} className="py-1 underline-offset-4 hover:underline">
                {item.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: all.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            item: new URL(item.href, SITE_URL).href,
          })),
        }}
      />
    </nav>
  );
}
