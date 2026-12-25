import { NextResponse, type NextRequest } from "next/server";
import { ACCESS, REFRESH, tokenCookies, type Tokens } from "@/lib/cookies";

const API_URL = process.env.API_URL || "http://localhost:8070";
const KEEP = 10 * 60 * 1000;

/**
 * The API accepts a refresh token only once, and signs the customer out when it
 * comes back. Tabs and preloaded links often ask at the same moment, or leave
 * before the answer arrives, so they all get the same answer for a while.
 * With more than one shop server, this has to move to a shared store.
 */
const renewals = new Map<string, Promise<Tokens | null>>();

/** New tokens, or null when the API refuses the old one */
function renew(refreshToken: string, userAgent: string) {
  const known = renewals.get(refreshToken);
  if (known) return known;
  const renewal = fetch(new URL("/refresh", API_URL), {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": userAgent },
    body: JSON.stringify({ refreshToken }),
    signal: AbortSignal.timeout(8000),
  }).then((res) => {
    if (res.ok) return res.json() as Promise<Tokens>;
    if (res.status < 500) return null;
    throw new Error(`API ${res.status} for /refresh`);
  });
  renewals.set(refreshToken, renewal);
  setTimeout(() => renewals.delete(refreshToken), KEEP).unref();
  // Try again next time when the API could not be reached
  renewal.catch(() => renewals.delete(refreshToken));
  return renewal;
}

/** Keeps customers signed in: gets new tokens when the short-lived one is gone */
export async function proxy(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH)?.value;
  if (!refreshToken || request.cookies.has(ACCESS)) return NextResponse.next();

  let tokens: Tokens | null;
  try {
    tokens = await renew(refreshToken, request.headers.get("user-agent") ?? "");
  } catch {
    return NextResponse.next();
  }

  // The page being opened needs them too, not only the browser
  const cookies = tokens ? tokenCookies(tokens) : [];
  if (!tokens) request.cookies.delete(REFRESH);
  for (const c of cookies) request.cookies.set(c.name, c.value);
  const response = NextResponse.next({ request: { headers: request.headers } });
  if (!tokens) response.cookies.delete(REFRESH);
  for (const c of cookies) response.cookies.set(c);
  return response;
}

export const config = {
  matcher: ["/((?!_next/|icon.svg|robots.txt|sitemap.xml).*)"],
};
