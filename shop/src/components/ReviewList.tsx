"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import type { FormState } from "@/actions/account";
import { deleteReview, saveReview } from "@/actions/reviews";
import { SHOP } from "@/lib/config";
import { formatDate } from "@/lib/format";
import type { MyReview, ToReview } from "@/lib/types";
import ConfirmButton from "./ConfirmButton";
import { TextArea } from "./Field";
import ProductImage from "./ProductImage";
import Stars, { STAR_PATH } from "./Stars";
import StateForm, { FormError } from "./StateForm";

const NAMES = ["Rất tệ", "Chưa tốt", "Tạm được", "Tốt", "Rất tốt"];

function StarInput({ initial = 0, error }: { initial?: number; error?: string }) {
  const [rating, setRating] = useState(initial);
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">Bạn chấm mấy sao?</legend>
      <div className="flex flex-wrap items-center gap-x-3">
        <div className="-ml-1.5 flex">
          {NAMES.map((name, i) => (
            <label
              key={name}
              className={`cursor-pointer rounded-xl p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-ink ${i < rating ? "text-star" : "text-line hover:text-muted"}`}
            >
              <input
                type="radio"
                name="rating"
                value={i + 1}
                checked={rating === i + 1}
                onChange={() => setRating(i + 1)}
                aria-label={`${i + 1} sao, ${name.toLowerCase()}`}
                aria-invalid={error && !rating ? true : undefined}
                className="sr-only"
              />
              <svg width={34} height={34} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d={STAR_PATH} />
              </svg>
            </label>
          ))}
        </div>
        <span className="text-muted">{NAMES[rating - 1]}</span>
      </div>
      {error && !rating && <p className="mt-1.5 text-sm font-medium text-low">{error}</p>}
    </fieldset>
  );
}

function ReviewForm({
  hidden,
  review,
  close,
}: {
  hidden: Record<string, string>;
  review?: MyReview;
  close: () => void;
}) {
  const [state, action, pending] = useActionState(async (previous: FormState, form: FormData) => {
    const next = await saveReview(previous, form);
    if (next.done) close();
    return next;
  }, {});
  return (
    <StateForm state={state} action={action} className="mt-5 grid max-w-xl gap-5">
      <FormError>{state.error}</FormError>
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <StarInput initial={review?.rating} error={state.errors?.rating} />
      <TextArea
        label="Nhận xét (không bắt buộc)"
        name="comment"
        maxLength={1000}
        defaultValue={review?.comment ?? ""}
        hint="Hiện công khai cùng tên của bạn, không kèm họ và email."
      />
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className="pill">
          {review ? "Lưu đánh giá" : "Gửi đánh giá"}
        </button>
        <button type="button" onClick={close} className="h-12 rounded-full px-5 font-medium hover:bg-soft">
          Thôi
        </button>
      </div>
    </StateForm>
  );
}

const Item = ({ picture, children }: { picture: string | null; children: ReactNode }) => (
  <li className="flex gap-4 border-b border-line py-5 sm:gap-6">
    <div className="size-16 shrink-0 overflow-hidden rounded-2xl sm:size-24">
      <ProductImage url={picture} alt="" sizes="96px" />
    </div>
    <div className="min-w-0 flex-1">{children}</div>
  </li>
);

/** Only one form is open at a time */
export default function ReviewList({ reviews, toReview }: { reviews: MyReview[]; toReview: ToReview[] }) {
  const [open, setOpen] = useState<string>();
  const close = () => setOpen(undefined);
  return (
    <>
      {toReview.length > 0 && (
        <section>
          <h2 className="text-[26px] sm:text-4xl">Chờ bạn đánh giá</h2>
          <ul className="mt-4 border-t border-line">
            {toReview.map((r) => {
              const key = `${r.orderId}:${r.productId}`;
              return (
                <Item key={key} picture={r.productPicture}>
                  <p className="text-lg leading-snug break-words">{r.productName}</p>
                  <p className="text-sm text-muted">Đơn {r.orderCode}</p>
                  {open === key ? (
                    <ReviewForm hidden={{ orderId: r.orderId, productId: r.productId }} close={close} />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOpen(key)}
                      aria-label={`Viết đánh giá ${r.productName}`}
                      className="pill mt-3"
                    >
                      Viết đánh giá
                    </button>
                  )}
                </Item>
              );
            })}
          </ul>
        </section>
      )}
      {reviews.length > 0 && (
        <section className={toReview.length > 0 ? "mt-14" : ""}>
          <h2 className="text-[26px] sm:text-4xl">Bạn đã đánh giá</h2>
          <ul className="mt-4 border-t border-line">
            {reviews.map((r) => (
              <Item key={r.id} picture={r.product.picture}>
                <Link
                  href={`/san-pham/${r.product.urlName}`}
                  className="text-lg leading-snug break-words underline-offset-4 hover:underline"
                >
                  {r.product.name}
                </Link>
                {open === r.id ? (
                  <ReviewForm hidden={{ id: r.id, productId: r.productId }} review={r} close={close} />
                ) : (
                  <>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                      <Stars value={r.rating} />
                      {formatDate(r.createdAt)}
                      {r.status === "HIDDEN" && <span>Shop đang ẩn đánh giá này</span>}
                    </p>
                    {r.comment && <p className="mt-2 max-w-prose whitespace-pre-line break-words">{r.comment}</p>}
                    {r.reply && (
                      <div className="mt-3 max-w-prose rounded-2xl bg-soft p-4">
                        <p className="text-sm font-semibold">{SHOP.name} trả lời</p>
                        <p className="mt-1 whitespace-pre-line break-words">{r.reply}</p>
                      </div>
                    )}
                    <div className="mt-1 flex flex-wrap items-center gap-x-5">
                      <button
                        type="button"
                        onClick={() => setOpen(r.id)}
                        aria-label={`Sửa đánh giá ${r.product.name}`}
                        className="py-2 underline underline-offset-4 hover:no-underline"
                      >
                        Sửa
                      </button>
                      <ConfirmButton
                        label="Xóa"
                        confirm="Xóa đánh giá"
                        about={`đánh giá ${r.product.name}`}
                        action={() => deleteReview(r.id, r.productId)}
                      />
                    </div>
                  </>
                )}
              </Item>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
