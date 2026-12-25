/** Cookies of the shop. Scripts on the page cannot read them. */
export const ACCESS = "shop_access";
export const REFRESH = "shop_refresh";
export const CART = "shop_cart";

const DAY = 24 * 60 * 60;

export type Tokens = { accessToken: string; refreshToken: string };

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});

export const CART_OPTIONS = cookieOptions(90 * DAY);

/** Seconds until the token expires, less one minute so it is never sent too late */
function lifetime(jwt: string) {
  const { exp } = JSON.parse(Buffer.from(jwt.split(".")[1], "base64url").toString()) as { exp: number };
  return Math.max(0, Math.floor(exp - Date.now() / 1000) - 60);
}

export const tokenCookies = ({ accessToken, refreshToken }: Tokens) => [
  { name: ACCESS, value: accessToken, ...cookieOptions(lifetime(accessToken)) },
  { name: REFRESH, value: refreshToken, ...cookieOptions(lifetime(refreshToken)) },
];
