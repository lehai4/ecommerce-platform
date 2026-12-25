import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  ProductStatus,
  Role,
  StockReason,
} from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from 'src/prisma/prisma.service';
import { lockRows } from 'src/util/lock-rows';
import { discounted, vnd } from 'src/util/money';
import { CartOwner, CartService } from '../cart/cart.service';
import { CheckoutDto, CreateOrderDto } from './dto/create-order.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { FindOrdersDto } from './dto/find-orders.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { guestOrderToken, isGuestOrderToken } from './guest-order-token';
import { canTransition, ORDER_STATUS_TRANSITIONS } from './order-status';
import { recordStockMovement } from '../stock/record-stock-movement';

/** Bank account for transfers, from env (VietQR bank id or BIN, e.g. "VCB" or "970436") */
function bankTransferConfig() {
  const bankId = process.env.BANK_ID?.trim() ?? '';
  const accountNo = process.env.BANK_ACCOUNT_NO?.trim() ?? '';
  const accountName = process.env.BANK_ACCOUNT_NAME?.trim() ?? '';
  return { bankId, accountNo, accountName, configured: !!(bankId && accountNo) };
}

/** What is returned for every order */
const orderInclude = {
  items: true,
  history: { orderBy: { createdAt: 'asc' } },
  user: { select: { id: true, email: true, name: true } },
} satisfies Prisma.OrderInclude;

/** What is returned in order lists */
const orderListInclude = {
  user: { select: { email: true } },
  _count: { select: { items: true } },
} satisfies Prisma.OrderInclude;

export type OrderWithDetails = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

/** Order as customers see it: notes and names in the history are internal */
export type CustomerOrder = Omit<OrderWithDetails, 'history'> & {
  history: { id: string; status: OrderStatus; createdAt: Date }[];
};

const forCustomer = (order: OrderWithDetails): CustomerOrder => ({
  ...order,
  history: order.history.map(({ id, status, createdAt }) => ({
    id,
    status,
    createdAt,
  })),
});

/** Paginated result */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  offset: number;
}

/** Manages customer orders: checkout, stock and status tracking */
@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cartService: CartService,
  ) {}

  /** Places an order for a signed-in user, or for a guest with a cart.
   *
   * Runs in one transaction with the products locked, so simultaneous orders
   * cannot sell the same item twice. Prices are copied from the products so
   * later edits don't change the order. With `fromCart`, the ordered products
   * also leave the cart.
   */
  async create(
    owner: CartOwner,
    dto: CreateOrderDto,
    fromCart = false,
  ): Promise<OrderWithDetails> {
    const userId = owner.userId ?? null;
    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) ?? 0) + item.quantity,
      );
    }
    const productIds = [...quantities.keys()];

    return this.prisma.$transaction(async (tx) => {
      await lockRows(tx, 'Product', productIds);

      if (fromCart) {
        // A second click waits for the lock, then finds the cart already empty
        const { count } = await tx.cartItem.deleteMany({
          where: {
            cart: userId ? { userId } : { guestToken: owner.guestToken ?? '' },
            productId: { in: productIds },
          },
        });
        if (count !== productIds.length) {
          throw new ConflictException(
            'Your cart has changed or was already ordered, please check it again',
          );
        }
      }

      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
          status: ProductStatus.ACTIVE,
          deletedAt: null,
        },
      });
      if (products.length !== productIds.length) {
        throw new NotFoundException(
          'Some products in the cart are no longer available',
        );
      }

      let subtotal = vnd(0);
      let total = vnd(0);
      const items: Prisma.OrderItemCreateWithoutOrderInput[] = [];

      for (const product of products) {
        const quantity = quantities.get(product.id);

        if (product.stock < quantity) {
          throw new ConflictException(
            `Not enough stock for "${product.name}" (${product.stock} left)`,
          );
        }
        await tx.product.update({
          where: { id: product.id },
          data: {
            stock: { decrement: quantity },
            soldCount: { increment: quantity },
          },
        });

        const basePrice = vnd(product.basePrice);
        const unitPrice = vnd(
          discounted(product.basePrice, product.discountPercentage),
        );
        const lineTotal = unitPrice.multiply(quantity);

        subtotal = subtotal.add(basePrice.multiply(quantity));
        total = total.add(lineTotal);

        items.push({
          product: { connect: { id: product.id } },
          productName: product.name,
          productPicture: product.picture,
          basePrice: basePrice.value,
          discountPercentage: product.discountPercentage,
          unitPrice: unitPrice.value,
          quantity,
          lineTotal: lineTotal.value,
        });
      }

      const order = await tx.order.create({
        data: {
          code: this.generateCode(),
          user: userId ? { connect: { id: userId } } : undefined,
          customerName: dto.customerName.trim(),
          phone: dto.phone.trim(),
          shippingAddress: dto.shippingAddress.trim(),
          note: dto.note?.trim() || null,
          paymentMethod: dto.paymentMethod ?? PaymentMethod.COD,
          subtotal: subtotal.value,
          discountTotal: subtotal.subtract(total).value,
          total: total.value,
          items: { create: items },
          history: {
            create: { status: OrderStatus.PENDING, changedById: userId },
          },
        },
        include: orderInclude,
      });

      for (const item of order.items) {
        await recordStockMovement(tx, {
          productId: item.productId,
          change: -item.quantity,
          reason: StockReason.SALE,
          orderId: order.id,
          userId,
        });
      }
      return order;
    });
  }

  /** Lists orders with filters and pagination. Pass `userId` to only list one user's orders. */
  async findAll(
    {
      status,
      paymentStatus,
      paymentMethod,
      search,
      page = 1,
      offset = 10,
    }: FindOrdersDto,
    userId?: string,
  ): Promise<Paginated<Prisma.OrderGetPayload<{ include: typeof orderListInclude }>>> {
    const term = search?.trim();
    const where: Prisma.OrderWhereInput = {
      status,
      paymentStatus,
      paymentMethod,
      userId,
      ...(term && {
        OR: [
          { code: { contains: term, mode: 'insensitive' } },
          { customerName: { contains: term, mode: 'insensitive' } },
          { phone: { contains: term } },
        ],
      }),
    };

    const [total, data] = await this.prisma.$transaction([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * offset,
        take: offset,
        orderBy: { createdAt: 'desc' },
        include: orderListInclude,
      }),
    ]);

    return { data, total, page, offset };
  }

  /** Number of orders and revenue per status, for dashboards and tabs */
  async summary(): Promise<
    { status: OrderStatus; count: number; total: string }[]
  > {
    const groups = await this.prisma.order.groupBy({
      by: ['status'],
      _count: { _all: true },
      _sum: { total: true },
    });

    return Object.values(OrderStatus).map((status) => {
      const group = groups.find((g) => g.status === status);
      return {
        status,
        count: group?._count._all ?? 0,
        total: group?._sum.total?.toString() ?? '0',
      };
    });
  }

  /** Returns one order. Customers can only see their own orders. */
  async findOne(
    id: string,
    userId: string,
    userRole: string,
  ): Promise<OrderWithDetails | CustomerOrder> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });

    if (!order || (userRole !== Role.ADMIN && order.userId !== userId)) {
      throw new NotFoundException('Order not found');
    }

    return userRole === Role.ADMIN ? order : forCustomer(order);
  }

  /** Admin moves an order to its next status */
  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
    adminId: string,
  ): Promise<OrderWithDetails> {
    return this.changeStatus(id, dto.status, adminId, dto.note);
  }

  /** Customer cancels their own order while it is still pending */
  async cancel(
    id: string,
    userId: string,
    note?: string,
  ): Promise<CustomerOrder> {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order || order.userId !== userId) {
      throw new NotFoundException('Order not found');
    }

    return forCustomer(
      await this.changeStatus(id, OrderStatus.CANCELLED, userId, note, true),
    );
  }

  /** Guest cancels their order while it is still pending */
  async cancelForGuest(
    id: string,
    token?: string,
    note?: string,
  ): Promise<CustomerOrder> {
    if (!isGuestOrderToken(id, token)) {
      throw new NotFoundException('Order not found');
    }
    return forCustomer(
      await this.changeStatus(id, OrderStatus.CANCELLED, null, note, true),
    );
  }

  /** Places an order with the items of the cart and empties the cart.
   *
   * Guests also get the `guestToken` they need to open the order again.
   */
  async checkout(
    owner: CartOwner,
    dto: CheckoutDto,
  ): Promise<OrderWithDetails & { guestToken: string | null }> {
    const items = await this.cartService.checkoutItems(owner);
    const order = await this.create(owner, { ...dto, items }, true);
    return {
      ...order,
      guestToken: owner.userId ? null : guestOrderToken(order.id),
    };
  }

  /** An order and how to pay it, for a guest who has its token */
  async findForGuest(id: string, token?: string) {
    const order =
      isGuestOrderToken(id, token) &&
      (await this.prisma.order.findUnique({
        where: { id },
        include: orderInclude,
      }));
    if (!order) throw new NotFoundException('Order not found');
    return { order: forCustomer(order), payment: this.paymentOf(order) };
  }

  /** What customers can choose at checkout */
  paymentMethods(): { method: PaymentMethod; available: boolean }[] {
    return [
      { method: PaymentMethod.COD, available: true },
      {
        method: PaymentMethod.BANK_TRANSFER,
        available: bankTransferConfig().configured,
      },
    ];
  }

  /** How to pay an order: amount, status and, for bank transfers, the QR code */
  async payment(id: string, userId: string, userRole: string) {
    return this.paymentOf(await this.findOne(id, userId, userRole));
  }

  private paymentOf(order: OrderWithDetails | CustomerOrder) {
    const bank = bankTransferConfig();
    const amount = Number(order.total);

    return {
      orderId: order.id,
      code: order.code,
      method: order.paymentMethod,
      status: order.paymentStatus,
      paidAt: order.paidAt,
      total: order.total,
      bankTransfer:
        order.paymentMethod === PaymentMethod.BANK_TRANSFER
          ? {
              configured: bank.configured,
              bankId: bank.bankId,
              accountNo: bank.accountNo,
              accountName: bank.accountName,
              amount,
              /** Must be written in the transfer message so the shop can match it */
              content: order.code,
              qrUrl: bank.configured
                ? `https://img.vietqr.io/image/${encodeURIComponent(bank.bankId)}-${encodeURIComponent(
                    bank.accountNo,
                  )}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(
                    order.code,
                  )}&accountName=${encodeURIComponent(bank.accountName)}`
                : null,
            }
          : null,
    };
  }

  /** Admin records the payment (money received, refunded, or a correction) */
  async updatePayment(
    id: string,
    dto: UpdatePaymentDto,
    adminId: string,
  ): Promise<OrderWithDetails> {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.paymentStatus === dto.status) {
      throw new BadRequestException(`Payment is already ${dto.status}`);
    }
    if (dto.status === PaymentStatus.REFUNDED && order.paymentStatus !== PaymentStatus.PAID) {
      throw new BadRequestException('Only a paid order can be refunded');
    }

    const label = { PAID: 'received', UNPAID: 'marked as unpaid', REFUNDED: 'refunded' }[
      dto.status
    ];
    return this.prisma.order.update({
      where: { id },
      data: {
        paymentStatus: dto.status,
        paidAt:
          dto.status === PaymentStatus.PAID
            ? new Date()
            : dto.status === PaymentStatus.UNPAID
            ? null
            : undefined,
        history: {
          create: {
            status: order.status,
            note: [`Payment ${label}`, dto.note?.trim()].filter(Boolean).join(': '),
            changedById: adminId,
          },
        },
      },
      include: orderInclude,
    });
  }

  /** Changes status, records history and restores stock on cancellation.
   *
   * The order is locked first, so it cannot be cancelled twice (which would
   * restore its stock twice) or cancelled while it is being confirmed.
   */
  private async changeStatus(
    id: string,
    status: OrderStatus,
    changedById: string | null,
    note?: string,
    onlyPending = false,
  ): Promise<OrderWithDetails> {
    return this.prisma.$transaction(async (tx) => {
      await lockRows(tx, 'Order', [id]);
      const order = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });
      if (!order) {
        throw new NotFoundException('Order not found');
      }
      if (onlyPending && order.status !== OrderStatus.PENDING) {
        throw new BadRequestException(
          'Only pending orders can be cancelled, please contact the shop',
        );
      }
      if (!canTransition(order.status, status)) {
        const allowed = ORDER_STATUS_TRANSITIONS[order.status];
        throw new BadRequestException(
          `Cannot change order from ${order.status} to ${status}` +
            (allowed.length ? ` (allowed: ${allowed.join(', ')})` : ''),
        );
      }

      if (status === OrderStatus.CANCELLED) {
        await lockRows(
          tx,
          'Product',
          order.items.map((i) => i.productId).filter(Boolean),
        );
        for (const item of order.items) {
          if (!item.productId) continue; // product was deleted
          await tx.product.updateMany({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
              soldCount: { decrement: item.quantity },
            },
          });
          await recordStockMovement(tx, {
            productId: item.productId,
            change: item.quantity,
            reason: StockReason.ORDER_CANCELLED,
            note: note?.trim() || null,
            orderId: order.id,
            userId: changedById,
          });
        }
      }

      // Cash on delivery: the money is collected when the order is delivered
      const codPaid =
        status === OrderStatus.DELIVERED &&
        order.paymentMethod === PaymentMethod.COD &&
        order.paymentStatus === PaymentStatus.UNPAID;

      return tx.order.update({
        where: { id },
        data: {
          status,
          ...(codPaid && { paymentStatus: PaymentStatus.PAID, paidAt: new Date() }),
          history: {
            create: { status, note: note?.trim() || null, changedById },
          },
        },
        include: orderInclude,
      });
    });
  }

  /** e.g. "OD-261118-7F3K2A" */
  private generateCode(): string {
    const now = new Date();
    const date = [
      now.getFullYear() % 100,
      now.getMonth() + 1,
      now.getDate(),
    ]
      .map((n) => String(n).padStart(2, '0'))
      .join('');
    const random = randomBytes(4)
      .toString('hex')
      .toUpperCase()
      .slice(0, 6);
    return `OD-${date}-${random}`;
  }
}
