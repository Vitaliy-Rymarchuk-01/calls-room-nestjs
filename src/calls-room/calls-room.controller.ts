import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { CallsRoomService } from './calls-room.service';
import { CreateCallsRoomDto } from './dto/create-calls-room.dto';
import { UpdateCallsRoomDto } from './dto/update-calls-room.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Role, User } from 'prisma/__generated__';
import { CreateBookingDto } from './dto/booking-room.dto';
import { JwtAuthGuard } from 'src/common/guards/auth.guard';
import { CurrentUser } from 'src/common/decorators/user.decorator';

@Controller('calls-room')
export class CallsRoomController {
  constructor(private readonly callsRoomService: CallsRoomService) {}

  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @Post('/create')
  create(@Body() createCallsRoomDto: CreateCallsRoomDto) {
    return this.callsRoomService.create(createCallsRoomDto);
  }

  @Post('/booking')
  bookingRoom(@Body() dto: CreateBookingDto) {
    return this.callsRoomService.bookingRoom(dto);
  }

  @Get('/available')
  findAvailableRooms(@Body() data: { startTime: string; endTime: string }) {
    const { startTime, endTime } = data;

    const start = new Date(startTime);
    const end = new Date(endTime);

    return this.callsRoomService.findAvailableRooms(start, end);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Delete('bookings/:id')
  async removeBooking(@Param('id') id: string, @CurrentUser() user: User) {
    return this.callsRoomService.removeBooking(id, user.id, user.role);
  }

  @Roles(Role.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get()
  async getBookings(@CurrentUser() user) {
    return this.callsRoomService.findBookings(user.id);
  }
}
