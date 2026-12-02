import type { User } from '../entities/user.entity';
import { Policy, PolicyBefore } from '@nestjs/authorization';
import { Role } from '../../../common/enums/role.enum';
@Policy()
export class UserPolicy implements PolicyBefore<User> {
  before(user: User | null) {
    if (user?.role === Role.ADMIN) return true;
  }

  create(user: User | null) {
    return user?.role === Role.ADMIN;
  }
  list(user: User | null) {
    return user?.role === Role.ADMIN;
  }
  remove(user: User | null) {
    return user?.role === Role.ADMIN;
  }

  // xem / sửa chính mình
  access(user: User | null, targetId: string) {
    return !!user && user.id === targetId;
  }
}
