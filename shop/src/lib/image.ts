/** Old local uploads are stored without "http://" */
const absolute = (url: string) => (/^https?:\/\//.test(url) ? url : `http://${url}`);

const isCloudinary = (url: string) => url.includes("res.cloudinary.com");
const isUnsplash = (url: string) => url.startsWith("https://images.unsplash.com/");

/**
 * Address of a product picture. The picture server makes a smaller copy that
 * is `width` pixels wide: "fill" crops it to a square, "limit" keeps its shape.
 */
export function imageUrl(url: string, width: number, crop: "fill" | "limit" = "fill") {
  if (isUnsplash(url)) {
    const u = new URL(url);
    u.searchParams.set("w", String(width));
    if (crop === "fill") u.searchParams.set("h", String(width));
    return u.href;
  }
  return absolute(url).replace(
    /(res\.cloudinary\.com\/[^/]+\/image\/upload\/)/,
    `$1${crop === "fill" ? `c_fill,g_auto,w_${width},h_${width}` : `c_limit,w_${width}`},f_auto,q_auto/`,
  );
}

export const imageSet = (url: string, widths: number[], crop?: "fill" | "limit") =>
  isCloudinary(url) || isUnsplash(url)
    ? widths.map((w) => `${imageUrl(url, w, crop)} ${w}w`).join(", ")
    : undefined;
