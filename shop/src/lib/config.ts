/** Change the shop's name and introduction here */
export const SHOP = {
  name: "CMS Store",
  tagline: "Phụ kiện, đồ gia dụng và thời trang",
  description:
    "Mua phụ kiện điện tử, giày dép, túi xách và đồ gia dụng. Xem giá, tình trạng còn hàng và đánh giá của người mua.",
};

/**
 * The large tile of the home page. The title goes in the top left corner, so
 * choose a picture that is plain there. When the category does not exist, the
 * best selling product is shown instead.
 */
export const HERO = {
  title: "Nghe cho đã",
  button: "Xem tai nghe",
  category: "demo-tai-nghe",
  picture: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80",
};

export const SITE_URL = process.env.SITE_URL || "http://localhost:3000";
