import { PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

/** A delivery address. Same fields and limits as an order, so it can be sent as is. */
export class CreateAddressDto {
  /** Short name; empty removes it
   * @example "Home"
   */
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(30)
  label?: string;

  /** Name of the person receiving the order
   * @example "Nguyen Van A"
   */
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  customerName: string;

  /** @example "0901234567" */
  @Trim()
  @IsString()
  @Matches(/^[0-9+()\-\s]{8,20}$/, { message: 'phone is not valid' })
  phone: string;

  /** @example "12 Nguyen Hue, District 1, Ho Chi Minh City" */
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  shippingAddress: string;

  /** true makes it the default address; to unset it, choose another one */
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

export class UpdateAddressDto extends PartialType(CreateAddressDto) {}
