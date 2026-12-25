# Shop

Trang cho khách xem và mua hàng (Next.js). Dữ liệu lấy từ `intern-ecommerce-api`.

```
npm install
npm run dev        # http://localhost:3000, cần API chạy ở cổng 8070
npm run typecheck
npm run build
```

- Cấu hình: chép `.env.example` thành `.env.local` nếu API không chạy ở `http://localhost:8070`.
- Tên shop và lời giới thiệu: `src/lib/config.ts`. Màu sắc: `src/app/globals.css`.
- Trang sản phẩm luôn đọc dữ liệu mới. Danh sách được lưu tạm 30 giây, danh mục 60 giây.

## Mua hàng

- Trình duyệt chỉ nói chuyện với máy chủ của shop. Mã đăng nhập và mã giỏ hàng nằm trong cookie mà script trên trang không đọc được (`src/lib/cookies.ts`). `src/proxy.ts` tự gia hạn phiên đăng nhập.
- Khách không cần tài khoản để đặt hàng. Họ mở lại đơn bằng đường dẫn có mã riêng (`/don-hang/...?ma=...`).
- Khách theo dõi và hủy đơn chưa xác nhận ngay trên trang đơn hàng. Mục `/tai-khoan` có tất cả đơn, đánh giá sản phẩm đã giao, sổ địa chỉ, đổi tên và mật khẩu.
- Chuyển khoản chỉ hiện khi API có `BANK_ID` và `BANK_ACCOUNT_NO`.
- Email đặt lại mật khẩu dẫn khách về `SHOP_PASSWORD_RESET_URL` của API.
- Khi chạy nhiều máy chủ shop cùng lúc, danh sách gia hạn trong `src/proxy.ts` phải chuyển sang nơi dùng chung.
