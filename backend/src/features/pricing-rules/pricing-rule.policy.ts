import { Policy, type PolicyBefore } from '@nestjs/authorization';
import { Role } from '../../common/enums/role.enum';
import type { User } from '../users/entities/user.entity';

@Policy()
export class PricingRulePolicy implements PolicyBefore<User> {
  before(user: User | null) {
    if (user?.role === Role.ADMIN) return true;
  }
  manage(user: User | null) {
    return user?.role === Role.STAFF;
  }
}
