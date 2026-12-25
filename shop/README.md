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
