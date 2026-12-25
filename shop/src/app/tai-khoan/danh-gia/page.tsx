import type { Metadata } from "next";
import ReviewList from "@/components/ReviewList";
import { call, requireSignIn } from "@/lib/session";
import type { MyReview, ToReview } from "@/lib/types";

export const metadata: Metadata = { title: "Đánh giá của tôi", robots: { index: false } };

export default async function MyReviewsPage() {
  await requireSignIn("/tai-khoan/danh-gia");
  const mine = await call<{ reviews: MyReview[]; toReview: ToReview[] }>("/review/mine");
  const empty = mine.reviews.length + mine.toReview.length === 0;
  return (
    <>
      <h1 className={empty ? "text-[26px] sm:text-4xl" : "sr-only"}>Đánh giá của tôi</h1>
      {empty ? (
        <p className="mt-4 text-lg text-muted">Khi đơn hàng đã giao, bạn đánh giá sản phẩm ở đây.</p>
      ) : (
        <ReviewList {...mine} />
      )}
    </>
  );
}
