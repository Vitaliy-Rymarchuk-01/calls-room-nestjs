import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CallsRoomModule } from './calls-room/calls-room.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AuthService } from './auth/auth.service';
import { UsersModule } from './users/users.module';
import { UsersService } from './users/users.service';
import { JwtModule } from '@nestjs/jwt';
import { RedisModule } from './common/cache/redis/redis.module';

@Module({
  imports: [CallsRoomModule, PrismaModule, AuthModule, UsersModule , JwtModule, RedisModule],
  controllers: [AppController],
  providers: [AppService, AuthService, UsersService],
})
export class AppModule {}
