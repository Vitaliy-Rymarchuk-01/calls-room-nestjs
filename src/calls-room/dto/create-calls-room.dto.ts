import { IsInt, IsString } from 'class-validator';

export class CreateCallsRoomDto {
  @IsString()
  name: string;

  @IsInt()
  capacity: number;
}
