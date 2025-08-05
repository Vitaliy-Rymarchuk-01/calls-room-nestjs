import { PickType } from '@nestjs/mapped-types';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { Role, User } from 'prisma/__generated__';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class RegisterDto extends LoginDto {
  @IsString()
  username: string;

  role?: Role
}
