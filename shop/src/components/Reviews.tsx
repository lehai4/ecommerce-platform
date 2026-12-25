import Link from "next/link";
import { getReviews } from "@/lib/api";
import { SHOP } from "@/lib/config";
import { formatDate, formatRating } from "@/lib/format";
import Pagination from "./Pagination";
import Stars from "./Stars";

export default async function Reviews({
  productId,
  base,
  page,
  rating,
}: {
  productId: string;
  /** Address of the product page */
  base: string;
  page: number;
  rating?: number;
}) {
  const reviews = await getReviews(productId, { page, rating });
  if (!reviews) return null;
  const { summary, data, total, offset } = reviews;

  const href = (change: { page?: number; rating?: number }) => {
    const params = new URLSearchParams();
    if (change.rating) params.set("sao", String(change.rating));
    if (change.page && change.page > 1) params.set("trang-dg", String(change.page));
    const query = params.toString();
    return `${base}${query && `?${query}`}#danh-gia`;
  };

  return (
    <section id="danh-gia" className="mt-16 sm:mt-20">
      <h2 className="text-[26px] sm:text-4xl">Đánh giá</h2>
      {summary.count === 0 ? (
        <p className="mt-3 text-muted">Chưa có đánh giá nào cho sản phẩm này.</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-10 md:grid-cols-[260px_minmax(0,1fr)]">
          <div>
            <p className="flex items-center gap-3">
              <span className="text-5xl font-semibold tracking-tight">{formatRating(summary.average)}</span>
              <span>
                <Stars value={summary.average} size={18} />
                <span className="mt-1 block text-sm text-muted">{summary.count} đánh giá</span>
              </span>
            </p>
            <ul className="mt-5">
              {summary.distribution.map((d) => {
                const active = rating === d.rating;
                const row = (
                  <>
                    <span className="w-11 text-left">{d.rating} sao</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                      <span
                        className="block h-full rounded-full bg-star"
                        style={{ width: `${(d.count / summary.count) * 100}%` }}
                      />
                    </span>
                    <span className="w-6 text-right text-muted">{d.count}</span>
                  </>
                );
                const style = "flex items-center gap-3 rounded-lg px-2 py-1.5 -mx-2 text-sm";
                return (
                  <li key={d.rating}>
                    {d.count > 0 ? (
                      <Link
                        href={href({ rating: active ? undefined : d.rating })}
                        aria-current={active || undefined}
                        className={`${style} ${active ? "bg-soft font-semibold" : "hover:bg-soft"}`}
                      >
                        {row}
                      </Link>
                    ) : (
                      <span className={style}>{row}</span>
                    )}
                  </li>
                );
              })}
            </ul>
            {rating && (
              <Link href={href({})} className="mt-2 inline-block py-2 font-medium underline underline-offset-4">
                Xem tất cả đánh giá
              </Link>
            )}
          </div>
          <div>
            <ul className="divide-y divide-line">
              {data.map((r) => (
                <li key={r.id} className="py-5 first:pt-0">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-semibold">{r.author === "Customer" ? "Khách hàng" : r.author}</span>
                    <Stars value={r.rating} />
                    <time dateTime={r.createdAt} className="text-sm text-muted">
                      {formatDate(r.createdAt)}
                    </time>
                  </p>
                  {r.comment && <p className="mt-2 max-w-prose whitespace-pre-line break-words">{r.comment}</p>}
                  {r.reply && (
                    <div className="mt-3 max-w-prose rounded-2xl bg-soft p-4">
                      <p className="text-sm font-semibold">{SHOP.name} trả lời</p>
                      <p className="mt-1 whitespace-pre-line break-words">{r.reply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {data.length === 0 && <p className="text-muted">Không có đánh giá ở trang này.</p>}
            <Pagination
              page={page}
              pages={Math.ceil(total / offset)}
              href={(n) => href({ page: n, rating })}
              label="Các trang đánh giá"
            />
          </div>
        </div>
      )}
    </section>
  );
}
