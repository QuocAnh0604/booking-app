import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { Repository } from 'typeorm';
import dataSource from './data-source';
import { Role } from '../common/enums/role.enum';
import { User } from '../features/users/entities/user.entity';

type SeedUser = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
};

const seedUsers: SeedUser[] = [
  {
    fullName: 'Admin tổng',
    email: 'admin@vach.vn',
    phone: '0901000001',
    password: 'Admin@123',
    role: Role.ADMIN,
  },
  {
    fullName: 'Lan Staff',
    email: 'staff@vach.vn',
    phone: '0901000002',
    password: 'Staff@123',
    role: Role.STAFF,
  },
  {
    fullName: 'Minh Staff',
    email: 'staff2@vach.vn',
    phone: '0901000003',
    password: 'Staff2@123',
    role: Role.STAFF,
  },
  {
    fullName: 'Nguyễn An',
    email: 'an@email.com',
    phone: '0912000001',
    password: 'Customer@123',
    role: Role.CUSTOMER,
  },
  {
    fullName: 'Trần Bình',
    email: 'binh@email.com',
    phone: '0912000002',
    password: 'Customer2@123',
    role: Role.CUSTOMER,
  },
  {
    fullName: 'Lê Chi',
    email: 'chi@email.com',
    phone: '0912000003',
    password: 'Customer3@123',
    role: Role.CUSTOMER,
  },
  // Có booking trong mock nhưng thiếu trong mock users:
  {
    fullName: 'Phạm Duy',
    email: 'duy@email.com',
    phone: '0912000004',
    password: 'Customer4@123',
    role: Role.CUSTOMER,
  },
  {
    fullName: 'Hoàng Mai',
    email: 'mai@email.com',
    phone: '0912000005',
    password: 'Customer5@123',
    role: Role.CUSTOMER,
  },
];
const logger = new Logger('SeedUsers');

async function seedUser(
  repository: Repository<User>,
  passwordHasher: PasswordHasher,
  input: SeedUser,
): Promise<void> {
  const email = input.email.trim().toLowerCase();
  const existing = await repository.findOneBy({ email });

  if (existing) {
    existing.fullName = input.fullName;
    existing.phone = input.phone;
    existing.role = input.role;
    await repository.save(existing);
    logger.log(`Updated existing ${input.role.toLowerCase()} user: ${email}`);
    return;
  }

  await repository.save(
    repository.create({
      fullName: input.fullName,
      email,
      phone: input.phone,
      passwordHash: await passwordHasher.hash(input.password),
      role: input.role,
    }),
  );
  logger.log(`Created ${input.role.toLowerCase()} user: ${email}`);
}

async function main(): Promise<void> {
  await dataSource.initialize();
  try {
    const repository = dataSource.getRepository(User);
    const passwordHasher = new PasswordHasher();
    for (const user of seedUsers) {
      await seedUser(repository, passwordHasher, user);
    }
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  logger.error('Failed to seed users', error);
  process.exitCode = 1;
});
