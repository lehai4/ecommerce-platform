import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Public } from 'src/auth/public.decorator';
import { IsAdmin } from 'src/common/decorators/is-admin.decorator';
import { CartOwnerService } from '../cart/cart-owner.service';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { CheckoutDto, CreateOrderDto } from './dto/create-order.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { FindOrdersDto } from './dto/find-orders.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderService } from './order.service';

type AuthUser = { userId: string; userRole: string };

/** Orders: checkout for customers, tracking for admins */
@ApiTags('order')
@ApiBearerAuth()
@Controller('order')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly cartOwner: CartOwnerService,
  ) {}

  @ApiOperation({ summary: 'Places an order with the items in the cart' })
  @Post()
  create(@Req() request: Request, @Body() dto: CreateOrderDto) {
    const { userId } = request.user as AuthUser;
    return this.orderService.create({ userId }, dto);
  }

  /** Like the cart: a Bearer token selects the user's cart, else X-Cart-Token a guest's */
  @ApiOperation({ summary: 'Places an order with the items of my cart, then empties it' })
  @ApiHeader({ name: 'X-Cart-Token', required: false, description: 'Guest cart token' })
  @Public()
  @Post('checkout')
  async checkout(@Req() request: Request, @Body() dto: CheckoutDto) {
    return this.orderService.checkout(await this.cartOwner.fromRequest(request), dto);
  }

  @ApiOperation({ summary: 'Payment methods and whether they can be used now' })
  @Public()
  @Get('payment-methods')
  paymentMethods() {
    return this.orderService.paymentMethods();
  }

  @ApiOperation({ summary: 'Order of a guest and how to pay it' })
  @ApiHeader({ name: 'X-Order-Token', description: 'guestToken returned by the checkout' })
  @Public()
  @Get('guest/:id')
  findForGuest(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-order-token') token?: string,
  ) {
    return this.orderService.findForGuest(id, token);
  }

  @ApiOperation({ summary: 'Guest cancels their pending order' })
  @ApiHeader({ name: 'X-Order-Token', description: 'guestToken returned by the checkout' })
  @Public()
  @Patch('guest/:id/cancel')
  cancelForGuest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelOrderDto,
    @Headers('x-order-token') token?: string,
  ) {
    return this.orderService.cancelForGuest(id, token, dto.note);
  }

  @ApiOperation({ summary: 'Admin lists all orders (filter by status, search)' })
  @IsAdmin()
  @Get('admin')
  findAll(@Query() dto: FindOrdersDto) {
    return this.orderService.findAll(dto);
  }

  @ApiOperation({ summary: 'Admin gets order count and revenue per status' })
  @IsAdmin()
  @Get('admin/summary')
  summary() {
    return this.orderService.summary();
  }

  @ApiOperation({ summary: 'Customer lists their own orders' })
  @Get()
  findMine(@Req() request: Request, @Query() dto: FindOrdersDto) {
    const { userId } = request.user as AuthUser;
    return this.orderService.findAll(dto, userId);
  }

  @ApiOperation({ summary: 'Gets one order (customers only their own)' })
  @Get(':id')
  findOne(@Req() request: Request, @Param('id', ParseUUIDPipe) id: string) {
    const { userId, userRole } = request.user as AuthUser;
    return this.orderService.findOne(id, userId, userRole);
  }

  @ApiOperation({ summary: 'How to pay the order (bank transfer QR, status)' })
  @Get(':id/payment')
  payment(@Req() request: Request, @Param('id', ParseUUIDPipe) id: string) {
    const { userId, userRole } = request.user as AuthUser;
    return this.orderService.payment(id, userId, userRole);
  }

  @ApiOperation({ summary: 'Admin records payment received, refunded or unpaid' })
  @IsAdmin()
  @Patch(':id/payment')
  updatePayment(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePaymentDto,
  ) {
    const { userId } = request.user as AuthUser;
    return this.orderService.updatePayment(id, dto, userId);
  }

  @ApiOperation({ summary: 'Admin changes the order status' })
  @IsAdmin()
  @Patch(':id/status')
  updateStatus(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    const { userId } = request.user as AuthUser;
    return this.orderService.updateStatus(id, dto, userId);
  }

  @ApiOperation({ summary: 'Customer cancels their pending order' })
  @Patch(':id/cancel')
  cancel(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelOrderDto,
  ) {
    const { userId } = request.user as AuthUser;
    return this.orderService.cancel(id, userId, dto.note);
  }
}
