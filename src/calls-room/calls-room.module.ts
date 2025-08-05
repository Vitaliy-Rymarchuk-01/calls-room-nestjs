import { Module } from '@nestjs/common';
import { CallsRoomService } from './calls-room.service';
import { CallsRoomController } from './calls-room.controller';

@Module({
  controllers: [CallsRoomController],
  providers: [CallsRoomService],
})
export class CallsRoomModule {}
