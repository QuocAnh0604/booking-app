import { Injectable } from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import { Booking } from './entities/booking.entity';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class BookingPolicy {
  canView(actor: User, booking: Booking): boolean {
    if (actor.role === Role.ADMIN) return true;

    if (actor.role === Role.STAFF) return true;

    return actor.role === Role.CUSTOMER && booking.userId === actor.id;
  }

  canCreate(actor: User): boolean {
    return (
      actor.role === Role.CUSTOMER ||
      actor.role === Role.STAFF ||
      actor.role === Role.ADMIN
    );
  }

  canChangeStatus(actor: User): boolean {
    return actor.role === Role.STAFF || actor.role === Role.ADMIN;
  }

  canCancel(actor: User, booking: Booking): boolean {
    if (actor.role === Role.STAFF || actor.role === Role.ADMIN) return true;
    return actor.role === Role.CUSTOMER && booking.userId === actor.id;
  }

  canViewReports(actor: User): boolean {
    return this.canChangeStatus(actor);
  }

  canDelete(actor: User): boolean {
    return actor.role === Role.ADMIN;
  }
}
