"use client";

import { useEffect } from "react";
import Notice, { primaryButton } from "@/components/Notice";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Notice title="Chưa tải được trang" text="Shop đang gặp trục trặc. Bạn đợi một chút rồi thử lại nhé.">
      <button type="button" onClick={() => retry()} className={primaryButton}>
        Thử lại
      </button>
    </Notice>
  );
}
