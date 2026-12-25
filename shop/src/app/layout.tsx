import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { connection } from "next/server";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { SHOP, SITE_URL } from "@/lib/config";
import "./globals.css";

const font = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SHOP.name} · ${SHOP.tagline}`, template: `%s · ${SHOP.name}` },
  description: SHOP.description,
  openGraph: { siteName: SHOP.name, locale: "vi_VN", type: "website" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Render on request, so building the shop does not need a running API
  await connection();
  return (
    <html lang="vi" className={font.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a
          href="#noi-dung"
          className="sr-only z-50 rounded-lg bg-brand px-4 py-2 text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
        >
          Đến nội dung chính
        </a>
        <Header />
        <main id="noi-dung" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
