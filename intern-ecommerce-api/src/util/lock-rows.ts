import { Prisma } from '@prisma/client';
import { table } from './raw-sql';

/**
 * Locks rows until the transaction ends: other transactions that lock the same
 * rows wait, so what is read afterwards stays true until it is written.
 *
 * Needed because `updateMany`/`deleteMany` in Prisma 3 first read the matching
 * ids and then write by id. Alone, `where: { stock: { gte: n } }` does not stop
 * two simultaneous orders from taking the same last item.
 *
 * Call it before reading the values to check. Ids are locked in a fixed order,
 * so two transactions cannot wait for each other.
 */
export async function lockRows(
  tx: Prisma.TransactionClient,
  model: 'Product' | 'Order',
  ids: string[],
): Promise<void> {
  if (!ids.length) return;
  await tx.$queryRaw`
    SELECT "id" FROM ${table(model)}
    WHERE "id" IN (${Prisma.join(ids)})
    ORDER BY "id"
    FOR UPDATE
  `;
}
