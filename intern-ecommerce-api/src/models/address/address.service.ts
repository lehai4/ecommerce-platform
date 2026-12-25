import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Address } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateAddressDto, UpdateAddressDto } from './dto/address.dto';

export const MAX_ADDRESSES = 20;

export type AddressView = Omit<Address, 'userId' | 'defaultAt'> & { isDefault: boolean };

/** Delivery addresses of a customer. Every change returns the updated list. */
@Injectable()
export class AddressService {
  constructor(private readonly prisma: PrismaService) {}

  /** Default address first, then the newest */
  async findAll(userId: string): Promise<AddressView[]> {
    const addresses = await this.prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    // The latest "defaultAt" wins, so there is always exactly one default,
    // also after the default address is deleted.
    addresses.sort(
      (a, b) => (b.defaultAt?.getTime() ?? 0) - (a.defaultAt?.getTime() ?? 0),
    );
    return addresses.map(({ userId: _userId, defaultAt: _defaultAt, ...address }, i) => ({
      ...address,
      isDefault: i === 0,
    }));
  }

  async create(userId: string, dto: CreateAddressDto): Promise<AddressView[]> {
    const { isDefault, label, ...fields } = dto;
    const count = await this.prisma.address.count({ where: { userId } });
    if (count >= MAX_ADDRESSES) {
      throw new BadRequestException(`You can save up to ${MAX_ADDRESSES} addresses`);
    }
    await this.prisma.address.create({
      data: {
        ...fields,
        label: label || null,
        userId,
        // The first address is the default until another one is chosen
        defaultAt: isDefault || count === 0 ? new Date() : null,
      },
    });
    return this.findAll(userId);
  }

  async update(userId: string, id: string, dto: UpdateAddressDto): Promise<AddressView[]> {
    const { isDefault, label, ...fields } = dto;
    const { count } = await this.prisma.address.updateMany({
      where: { id, userId },
      data: {
        ...fields,
        label: label === undefined ? undefined : label || null,
        defaultAt: isDefault ? new Date() : undefined,
      },
    });
    if (count === 0) throw new NotFoundException('Address not found');
    return this.findAll(userId);
  }

  async remove(userId: string, id: string): Promise<AddressView[]> {
    const { count } = await this.prisma.address.deleteMany({ where: { id, userId } });
    if (count === 0) throw new NotFoundException('Address not found');
    return this.findAll(userId);
  }
}
