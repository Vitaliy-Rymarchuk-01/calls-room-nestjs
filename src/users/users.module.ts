import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { CallsRoomService } from 'src/calls-room/calls-room.service';


@Module({
  controllers: [UsersController],
  providers: [UsersService, CallsRoomService],
})
export class UsersModule {}
