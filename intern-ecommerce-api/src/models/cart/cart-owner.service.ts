import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { accessJwtConfig } from 'src/config/jwt.config';
import { CartOwner } from './cart.service';

/** Header with the token of a guest's cart */
export const CART_TOKEN = 'x-cart-token';

/** Finds out whose cart a public request is about */
@Injectable()
export class CartOwnerService {
  constructor(private readonly jwtService: JwtService) {}

  /** Signed-in user if a valid token is sent, else the guest token */
  async fromRequest(req: Request): Promise<CartOwner> {
    const header = req.headers.authorization;
    if (header?.startsWith('Bearer ')) {
      try {
        const payload = await this.jwtService.verifyAsync<{ sub: string }>(
          header.slice('Bearer '.length),
          { secret: accessJwtConfig.secret as string },
        );
        return { userId: payload.sub };
      } catch {
        // Expired/invalid session: let the client refresh instead of silently using a guest cart
        throw new UnauthorizedException();
      }
    }
    return { guestToken: req.header(CART_TOKEN)?.trim() || undefined };
  }
}
