import { imageSet, imageUrl } from "@/lib/image";
import { BagIcon } from "./icons";

/** Square picture of a product, or a quiet placeholder when it has none */
export default function ProductImage({
  url,
  alt,
  sizes,
  eager,
}: {
  url: string | null;
  alt: string;
  sizes: string;
  eager?: boolean;
}) {
  if (!url) {
    return (
      <div className="grid size-full place-items-center bg-brand-soft text-brand/35">
        <BagIcon width="34%" height="34%" strokeWidth={0.9} />
        <span className="sr-only">Chưa có ảnh</span>
      </div>
    );
  }
  return (
    // Cloudinary already resizes the pictures
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl(url, 600)}
      srcSet={imageSet(url, [200, 400, 600, 900])}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className="size-full object-cover"
    />
  );
}
