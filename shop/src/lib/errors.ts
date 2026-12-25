import "server-only";
import { ApiError } from "./session";

/** What the API answers in English, in the words of the shop */
const MESSAGES: [RegExp, string][] = [
  [/^Only (\d+) "(.+)" left/, "“$2” chỉ còn $1 sản phẩm."],
  [/^Not enough stock for "(.+)" \((\d+) left\)/, "“$1” chỉ còn $2 sản phẩm."],
  [/^"(.+)" is out of stock/, "“$1” đã hết hàng."],
  [/^This product is not in the cart/, "Sản phẩm này không còn trong giỏ."],
  [/not available|no longer available/, "Có sản phẩm không còn bán."],
  [/^Please update your cart first: (.+)/, "Chưa đặt được vì có sản phẩm hết hàng hoặc không đủ số lượng: $1."],
  [/^Your cart (is empty|has changed)/, "Giỏ hàng vừa thay đổi hoặc đã được đặt. Bạn kiểm tra lại giỏ nhé."],
  [/^Invalid email or password/, "Email hoặc mật khẩu không đúng."],
  [/has been locked/, "Tài khoản này đã bị khóa. Bạn liên hệ shop để được giúp."],
  [/^E-mail already in use/, "Email này đã có tài khoản."],
  [/^Must be an e-mail/, "Email không hợp lệ."],
  [/^This link is invalid or has expired/, "Đường dẫn đã hết hạn hoặc đã được dùng. Bạn yêu cầu đường dẫn mới nhé."],
  [/^Only pending orders can be cancelled/, "Shop đã xử lý đơn này nên không hủy được nữa. Bạn liên hệ shop để được giúp."],
  [/^Cannot change order/, "Đơn này không hủy được nữa."],
  [/^Order not found/, "Không tìm thấy đơn hàng này."],
  [/^You can only review/, "Chỉ đánh giá được sản phẩm trong đơn đã giao."],
  [/^You already reviewed/, "Bạn đã đánh giá sản phẩm này rồi."],
  [/^Review not found/, "Đánh giá này không còn nữa."],
  [/^Address not found/, "Địa chỉ này không còn được lưu."],
  [/^You can save up to (\d+) addresses/, "Bạn lưu được tối đa $1 địa chỉ. Bạn xóa bớt rồi thêm lại nhé."],
  [/^Invalid current password/, "Mật khẩu hiện tại không đúng."],
  [/^phone is not valid/, "Số điện thoại không hợp lệ."],
];

/** Sentence to show for a failed call. Unexpected problems are written to the log. */
export function explain(error: unknown): string {
  if (error instanceof ApiError && error.status < 500) {
    for (const [pattern, text] of MESSAGES) {
      const match = error.message.match(pattern);
      if (match) return text.replace(/\$(\d)/g, (_, i) => match[Number(i)]);
    }
    if (error.status === 401) return "Phiên đăng nhập đã hết. Bạn đăng nhập lại nhé.";
  }
  console.error(error);
  return "Shop đang gặp trục trặc. Bạn đợi một chút rồi thử lại nhé.";
}
