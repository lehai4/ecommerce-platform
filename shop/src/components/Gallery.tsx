"use client";

import { useRef, useState } from "react";
import { imageSet, imageUrl } from "@/lib/image";
import ProductImage from "./ProductImage";

/** Pictures side by side: swipe on phones, or pick a thumbnail */
export default function Gallery({ urls, name }: { urls: string[]; name: string }) {
  const strip = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  const show = (index: number) => {
    const el = strip.current;
    el?.scrollTo({ left: index * el.clientWidth });
  };

  if (urls.length === 0) {
    return (
      <div className="aspect-square overflow-hidden rounded-[26px]">
        <ProductImage url={null} alt="" sizes="" />
      </div>
    );
  }
  return (
    <div>
      <ul
        ref={strip}
        onScroll={(e) => {
          const el = e.currentTarget;
          setCurrent(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto rounded-[26px] bg-soft scrollbar-none motion-safe:scroll-smooth"
      >
        {urls.map((url, i) => (
          <li key={url} className="relative aspect-square w-full shrink-0 snap-center overflow-hidden">
            {/* A blurred copy fills the sides of pictures that are not square */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl(url, 120)} alt="" loading="lazy" className="absolute inset-0 size-full scale-125 object-cover blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl(url, 1000, "limit")}
              srcSet={imageSet(url, [400, 700, 1000, 1400], "limit")}
              sizes="(min-width: 768px) 50vw, 100vw"
              alt={urls.length > 1 ? `${name}, ảnh ${i + 1}` : name}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : undefined}
              className="relative size-full object-contain"
            />
          </li>
        ))}
      </ul>
      {urls.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto p-0.5 scrollbar-none">
          {urls.map((url, i) => (
            <li key={url} className="shrink-0">
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === current || undefined}
                className={`block size-[76px] overflow-hidden rounded-2xl border-2 ${i === current ? "border-ink" : "border-transparent opacity-75 hover:opacity-100"}`}
              >
                <ProductImage url={url} alt="" sizes="64px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
