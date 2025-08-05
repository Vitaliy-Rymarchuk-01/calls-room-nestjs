import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthService } from './auth.service';

import { Request, Response } from 'express';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { CurrentUser } from 'src/common/decorators/user.decorator';
import { User } from 'prisma/__generated__';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { refreshToken, ...response } = await this.authService.login(dto);
    this.authService.addRefreshTokenToResponse(res, refreshToken);

    return response;
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { refreshToken, ...response } = await this.authService.register(dto);
    this.authService.addRefreshTokenToResponse(res, refreshToken);

    return response;
  }

  @HttpCode(200)
  @Post('logout')
  async logout(
    @Res({ passthrough: true }) res: Response,
    @CurrentUser() user: User,
  ) {
    if (!user) {
      throw new Error('User already logout');
    }
    this.authService.removeRefreshTokenFromResponse(res, user.id);

    return true;
  }

  @HttpCode(200)
  @Post('login/access-token')
  async createOrUpdateTokens(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @CurrentUser() user
  ) {
    if (!user) {
      throw new Error('User already logout');
    }

    const refreshTokenFromCookies =
      req.cookies[this.authService.REFRESH_TOKEN_NAME];

    if (!refreshTokenFromCookies) {
      this.authService.removeRefreshTokenFromResponse(res, user.id);
      throw new UnauthorizedException('Refresh token not passed');
    }

    const { refreshToken, ...response } =
      await this.authService.createOrUpdateTokens(refreshTokenFromCookies);

    this.authService.addRefreshTokenToResponse(res, refreshToken);

    return response;
  }

  @HttpCode(200)
  @Get('me')
  getMe(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.authService.getMe(req);
  }
}
