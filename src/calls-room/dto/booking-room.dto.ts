// create-booking.dto.ts
import { IsISO8601, IsString } from 'class-validator';

export class CreateBookingDto {
  @IsISO8601()
  startTime: string;

  @IsISO8601()
  endTime: string;

  @IsString()
  roomId: string;

  @IsString()
  userId: string;
}