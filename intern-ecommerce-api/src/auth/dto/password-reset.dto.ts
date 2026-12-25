import { PickType } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { CreateUserDto } from 'src/models/user/dto/create-user.dto';

export class ForgotPasswordDto extends PickType(CreateUserDto, [
  'email',
] as const) {}

/** The new password follows the same rules as when registering */
export class ResetPasswordDto extends PickType(CreateUserDto, [
  'password',
] as const) {
  /** Token from the link in the email */
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  token: string;
}
