import type { Metadata } from "next";
import Link from "next/link";
import Notice, { primaryButton } from "@/components/Notice";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <Notice title="Không tìm thấy trang này" text="Sản phẩm có thể đã ngừng bán, hoặc đường dẫn bị sai.">
      <Link href="/san-pham" className={primaryButton}>
        Xem tất cả sản phẩm
      </Link>
    </Notice>
  );
}
