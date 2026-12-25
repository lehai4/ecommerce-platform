import Link from "next/link";

const box = "grid h-11 min-w-11 place-items-center rounded-xl px-3 font-medium";

/** Numbered pages: first, last and the ones around the current */
export default function Pagination({
  page,
  pages,
  href,
  label,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
  label: string;
}) {
  if (pages <= 1) return null;
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 1,
  );
  return (
    <nav aria-label={label} className="mt-10">
      <ul className="flex flex-wrap justify-center gap-1.5">
        {shown.map((n, i) => (
          <li key={n} className="flex items-center gap-1.5">
            {i > 0 && n - shown[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
            {n === page ? (
              <span aria-current="page" className={`${box} bg-brand text-white`}>
                {n}
              </span>
            ) : (
              <Link href={href(n)} aria-label={`Trang ${n}`} className={`${box} hover:bg-surface`}>
                {n}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
