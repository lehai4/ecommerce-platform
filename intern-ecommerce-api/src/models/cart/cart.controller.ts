import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Public } from 'src/auth/public.decorator';
import { CartOwnerService } from './cart-owner.service';
import { CartService } from './cart.service';
import {
  AddCartItemDto,
  MergeCartDto,
  SetCartQuantityDto,
} from './dto/cart-item.dto';

/**
 * Shopping cart for signed-in users and guests.
 *
 * Every route is public: a valid Bearer token selects the user's cart,
 * otherwise the guest cart from the X-Cart-Token header is used (and created
 * on the first add; its token is returned in the response).
 */
@ApiTags('cart')
@ApiHeader({ name: 'X-Cart-Token', required: false, description: 'Guest cart token' })
@Controller('cart')
export class CartController {
  constructor(
    private readonly cartService: CartService,
    private readonly cartOwner: CartOwnerService,
  ) {}

  @ApiOperation({ summary: 'Current cart with prices, totals and warnings' })
  @Public()
  @Get()
  async get(@Req() req: Request) {
    return this.cartService.get(await this.cartOwner.fromRequest(req));
  }

  @ApiOperation({ summary: 'Adds a product to the cart' })
  @Public()
  @Post('items')
  async add(
    @Req() req: Request,
    @Body() dto: AddCartItemDto,
  ) {
    return this.cartService.addItem(await this.cartOwner.fromRequest(req), dto.productId, dto.quantity);
  }

  @ApiOperation({ summary: 'Sets the quantity of a product (0 removes it)' })
  @Public()
  @Patch('items/:productId')
  async setQuantity(
    @Req() req: Request,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: SetCartQuantityDto,
  ) {
    return this.cartService.setQuantity(await this.cartOwner.fromRequest(req), productId, dto.quantity);
  }

  @ApiOperation({ summary: 'Removes a product from the cart' })
  @Public()
  @Delete('items/:productId')
  async remove(
    @Req() req: Request,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.cartService.removeItem(await this.cartOwner.fromRequest(req), productId);
  }

  @ApiOperation({ summary: 'Empties the cart' })
  @Public()
  @Delete()
  async clear(@Req() req: Request) {
    return this.cartService.clear(await this.cartOwner.fromRequest(req));
  }

  @ApiOperation({ summary: 'Accepts the current prices (removes price-change warnings)' })
  @Public()
  @Post('accept-prices')
  async acceptPrices(@Req() req: Request) {
    return this.cartService.acceptPrices(await this.cartOwner.fromRequest(req));
  }

  @ApiOperation({ summary: 'After sign in: moves the guest cart into the user cart' })
  @Public()
  @Post('merge')
  async merge(@Req() req: Request, @Body() dto: MergeCartDto) {
    const { userId } = await this.cartOwner.fromRequest(req);
    if (!userId) throw new UnauthorizedException('Sign in to merge your cart');
    return this.cartService.merge(userId, dto.guestToken);
  }
}
