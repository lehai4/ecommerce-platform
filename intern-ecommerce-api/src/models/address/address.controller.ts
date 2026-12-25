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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AddressService } from './address.service';
import { CreateAddressDto, UpdateAddressDto } from './dto/address.dto';

type AuthUser = { userId: string };

/** Address book of the signed-in customer */
@ApiTags('address')
@ApiBearerAuth()
@Controller('address')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @ApiOperation({ summary: 'My saved addresses, default first' })
  @Get()
  findAll(@Req() request: Request) {
    return this.addressService.findAll((request.user as AuthUser).userId);
  }

  @ApiOperation({ summary: 'Saves an address, returns the updated list' })
  @Post()
  create(@Req() request: Request, @Body() dto: CreateAddressDto) {
    return this.addressService.create((request.user as AuthUser).userId, dto);
  }

  @ApiOperation({ summary: 'Edits an address or makes it the default, returns the updated list' })
  @Patch(':id')
  update(
    @Req() request: Request,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addressService.update((request.user as AuthUser).userId, id, dto);
  }

  @ApiOperation({ summary: 'Deletes an address, returns the updated list' })
  @Delete(':id')
  remove(@Req() request: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.addressService.remove((request.user as AuthUser).userId, id);
  }
}
