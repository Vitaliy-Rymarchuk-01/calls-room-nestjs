import {
  Injectable,
  Logger,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Prisma, type User } from 'prisma/__generated__';
import { PrismaService } from 'src/prisma/prisma.service';

type UserWithoutPassword = Omit<User, 'password'>;

function removePassword<T extends { password?: string }>(
  user: T,
): Omit<T, 'password'> {
  const { password, ...rest } = user;
  return rest;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto): Promise<UserWithoutPassword> {
    try {
      const user: User = await this.prisma.user.create({ data: createUserDto });
      return removePassword(user);
    } catch (error) {
      this.logger.error('User creation failed', error.stack);
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  async findAll(): Promise<UserWithoutPassword[]> {
    try {
      const users = await this.prisma.user.findMany();
      return users.map(removePassword);
    } catch (error) {
      this.logger.error('Failed to get users', error.stack);
      throw new InternalServerErrorException('Failed to get users');
    }
  }

  async findOne(
    where: Prisma.UserWhereUniqueInput,
  ): Promise<UserWithoutPassword> {
    try {
      const user = await this.prisma.user.findUnique({
        where,
      });

      if (!user) {
        this.logger.warn(`User not found with id: ${where.id}`);
        throw new NotFoundException('User not found');
      }

      return removePassword(user);
    } catch (error) {
      this.logger.error(`Error finding user with id: ${where.id}`, error.stack);
      throw new NotFoundException('User not found');
    }
  }

  async findByEmail(email: Prisma.UserWhereUniqueInput): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: email });
    if (!user) {
      this.logger.warn(`User not found with email: ${email}`);
      return null;
    }
    return user;
  }

  async update(
    id: Prisma.UserWhereUniqueInput,
    updateUserDto: UpdateUserDto,
  ): Promise<UserWithoutPassword> {
    try {
      const user: User = await this.prisma.user.update({
        where: id,
        data: updateUserDto,
      });
      return removePassword(user);
    } catch (error) {
      this.logger.error(`Failed to update user with id: ${id}`, error.stack);
      throw new InternalServerErrorException('Failed to update user');
    }
  }

  async remove(id: Prisma.UserWhereUniqueInput): Promise<User> {
    try {
      return await this.prisma.user.delete({ where: id });
    } catch (error) {
      this.logger.error(`Failed to delete user with id: ${id}`, error.stack);
      throw new InternalServerErrorException('Failed to delete user');
    }
  }
}
