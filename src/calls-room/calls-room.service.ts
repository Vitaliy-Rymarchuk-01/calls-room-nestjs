import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateCallsRoomDto } from './dto/create-calls-room.dto';
import { UpdateCallsRoomDto } from './dto/update-calls-room.dto';
import { Booking, Room } from 'prisma/__generated__';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBookingDto } from './dto/booking-room.dto';

@Injectable()
export class CallsRoomService {
  private readonly logger = new Logger(CallsRoomService.name);
  constructor(private readonly prisma: PrismaService) {}

  async create(createRoomDto: CreateCallsRoomDto): Promise<Room> {
    try {
      const room = await this.prisma.room.create({
        data: createRoomDto,
      });
      return room;
    } catch (error) {
      this.logger.error('Failed to create room', error.stack);
      throw new InternalServerErrorException('Room creation failed');
    }
  }

  async bookingRoom(dto: CreateBookingDto): Promise<Booking> {
    try {
      const booking = await this.prisma.booking.create({
        data: {
          startTime: new Date(dto.startTime),
          endTime: new Date(dto.endTime),
          roomId: dto.roomId,
          userId: dto.userId,
        },
      });
      return booking;
    } catch (error) {
      if (error.meta?.target?.includes('user_id_room_id')) {
        throw new ConflictException('This user already booked this room.');
      }

      this.logger.error('Booking creation failed', error.stack);
      throw new InternalServerErrorException('Failed to create booking');
    }
  }

  async findAvailableRooms(startTime: Date, endTime: Date) {
    return this.prisma.room.findMany({
      where: {
        bookings: {
          none: {
            AND: [
              { startTime: { lt: endTime } },
              { endTime: { gt: startTime } },
            ],
          },
        },
      },
    });
  }

  async removeBooking(
    bookingId: string,
    currentUserId: string,
    currentUserRole: 'ADMIN' | 'USER',
  ) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (currentUserRole !== 'ADMIN' && booking.userId !== currentUserId) {
      throw new ForbiddenException('You can only delete your own bookings');
    }

    try {
      return await this.prisma.booking.delete({
        where: { id: bookingId },
      });
    } catch (error) {
      this.logger.error('Failed to delete booking', error.stack);
      throw new InternalServerErrorException('Failed to delete booking');
    }
  }

  async findBookings(currentUserId: string) {
    return this.prisma.booking.findMany({
      include: {
        room: true,
        user: true,
      },
    });
  }

  async getUserFutureBookings(
    targetUserId: string,
    currentUserId: string,
    currentUserRole: 'ADMIN' | 'USER',
  ) {
    if (currentUserRole !== 'ADMIN' && targetUserId !== currentUserId) {
      throw new ForbiddenException('Access denied');
    }

    const now = new Date();

    return this.prisma.booking.findMany({
      where: {
        userId: targetUserId,
        startTime: {
          gte: now,
        },
      },
      include: {
        room: true,
      },
      orderBy: {
        startTime: 'asc',
      },
    });
  }
}
