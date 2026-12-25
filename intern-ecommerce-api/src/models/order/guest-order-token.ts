import { createHmac, timingSafeEqual } from 'crypto';

/** Secret that lets a guest open their order again.
 *
 * Calculated from the order, so it is not stored and does not appear in what
 * the API returns to admins.
 */
export const guestOrderToken = (orderId: string): string =>
  createHmac('sha256', process.env.ACCESS_JWT_SECRET)
    .update(`guest-order:${orderId}`)
    .digest('base64url');

export function isGuestOrderToken(orderId: string, token = ''): boolean {
  const expected = Buffer.from(guestOrderToken(orderId));
  const received = Buffer.from(token);
  return expected.length === received.length && timingSafeEqual(expected, received);
}
