/** Old local uploads are stored without "http://" */
const absolute = (url: string) => (/^https?:\/\//.test(url) ? url : `http://${url}`);

/**
 * Address of a product picture. Cloudinary makes a smaller copy that is
 * `width` pixels wide: "fill" crops it to a square, "limit" keeps its shape.
 */
export const imageUrl = (url: string, width: number, crop: "fill" | "limit" = "fill") =>
  absolute(url).replace(
    /(res\.cloudinary\.com\/[^/]+\/image\/upload\/)/,
    `$1${crop === "fill" ? `c_fill,g_auto,w_${width},h_${width}` : `c_limit,w_${width}`},f_auto,q_auto/`,
  );

export const imageSet = (url: string, widths: number[], crop?: "fill" | "limit") =>
  url.includes("res.cloudinary.com")
    ? widths.map((w) => `${imageUrl(url, w, crop)} ${w}w`).join(", ")
    : undefined;
