import { Policy, type PolicyBefore } from '@nestjs/authorization';
import { Role } from '../../common/enums/role.enum';
import type { User } from '../users/entities/user.entity';

@Policy()
export class CourtPolicy implements PolicyBefore<User> {
  before(user: User | null) {
    if (user?.role === Role.ADMIN) return true;
  }
  create(user: User | null) {
    return user?.role === Role.STAFF;
  }
  update(user: User | null) {
    return user?.role === Role.STAFF;
  }
  remove(user: User | null) {
    return user?.role === Role.STAFF;
  }
  view(user: User | null) {
    return user !== null && user !== undefined;
  }
}
