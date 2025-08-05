import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { JwtService } from '@nestjs/jwt';

import { verify, hash } from 'argon2';
import { Request, Response } from 'express';
import { UsersService } from 'src/users/users.service';
import { REDIS_CLIENT } from 'src/common/cache/redis/provider.module';
import Redis from 'ioredis';

@Injectable()
export class AuthService {
  EXPIRE_DAY_REFRESH_TOKEN = 7;
  REFRESH_TOKEN_NAME = 'refreshToken';

  constructor(
    private readonly jwt: JwtService,
    private readonly usersService: UsersService,
    @Inject(REDIS_CLIENT) private readonly redisClient: Redis,
  ) {}

  async login(authDto: LoginDto) {
    const { password, ...user } = await this.validateUser(authDto);
    const tokens = this.createTokens(user.id);

    this.redisClient.set(
      `user:${user.id}:accessToken`,
      tokens.accessToken,
      'EX',
      60 * 60,
    );
    this.redisClient.set(
      `user:${user.id}:refreshToken`,
      tokens.refreshToken,
      'EX',
      60 * 60 * 24 * 7,
    );

    return {
      user,
      ...tokens,
    };
  }

  async register(authDto: RegisterDto) {
    const userIsExist = await this.usersService.findByEmail({
      email: authDto.email,
    });
    if (userIsExist)
      throw new BadRequestException('User with this @email already exists');

    const newUser = {
      username: authDto.username,
      email: authDto.email,
      password: await hash(authDto.password),
      role: authDto.role,
    };

    const user = await this.usersService.create(newUser);
    if (!user) {
      throw new BadRequestException('User creating was failed');
    }
    const tokens = this.createTokens(user.id);

    this.redisClient.set(
      `user:${user.id}:accessToken`,
      tokens.accessToken,
      'EX',
      60 * 60,
    );
    this.redisClient.set(
      `user:${user.id}:refreshToken`,
      tokens.refreshToken,
      'EX',
      60 * 60 * 24 * 7,
    );

    return {
      user,
      ...tokens,
    };
  }

  private createTokens(userId: string) {
    const data = { id: userId };

    const accessToken = this.jwt.sign(data, { expiresIn: '1h' });
    const refreshToken = this.jwt.sign(data, { expiresIn: '7d' });

    return { accessToken, refreshToken };
  }

  private async validateUser(authDto: LoginDto) {
    const user = await this.usersService.findByEmail({ email: authDto.email });

    const isValid = user && (await verify(user.password, authDto.password));

    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return user;
  }

  addRefreshTokenToResponse(res: Response, refreshToken: string) {
    const expiresIn = new Date();
    expiresIn.setDate(expiresIn.getDate() + this.EXPIRE_DAY_REFRESH_TOKEN);

    res.cookie(this.REFRESH_TOKEN_NAME, refreshToken, {
      httpOnly: true,
      domain: 'localhost',
      expires: expiresIn,
      secure: true,
      sameSite: 'none',
    });
  }

  removeRefreshTokenFromResponse(res: Response, userId: String) {
    this.redisClient.del(`user:${userId}:accessToken`);
    this.redisClient.del(`user:${userId}:refreshToken`);

    res.cookie(this.REFRESH_TOKEN_NAME, '', {
      httpOnly: true,
      domain: 'localhost',
      expires: new Date(0),
      secure: true,
      sameSite: 'none',
    });
  }

  async createOrUpdateTokens(refreshToken: string) {
    const result = await this.jwt.verifyAsync(refreshToken);
    if (!result) throw new UnauthorizedException('Invalid refresh token');

    const user = await this.usersService.findOne({ id: result.id });

    const tokens = this.createTokens(user.id);

    return {
      user,
      ...tokens,
    };
  }

  async getMe(req: Request) {
    const accessToken = req.headers['authorization'];

    if (!accessToken) {
      throw new UnauthorizedException('Access token not provided');
    }

    const preAccessToken = accessToken.replace('Bearer ', '');

    const userId = await this.jwt.verifyAsync(preAccessToken);
    const user = await this.usersService.findOne({ id: userId.id });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return { accessToken: preAccessToken, user };
  }
}
