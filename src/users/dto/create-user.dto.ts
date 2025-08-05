import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import { Role } from 'prisma/__generated__';



export class CreateUserDto {
  @IsString()
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  role?: Role;
}
