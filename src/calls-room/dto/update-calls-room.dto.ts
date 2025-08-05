import { PartialType } from '@nestjs/mapped-types';
import { CreateCallsRoomDto } from './create-calls-room.dto';

export class UpdateCallsRoomDto extends PartialType(CreateCallsRoomDto) {}
