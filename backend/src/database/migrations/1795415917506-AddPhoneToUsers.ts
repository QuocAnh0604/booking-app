import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPhoneToUsers1795415917506 implements MigrationInterface {
  name = 'AddPhoneToUsers1795415917506';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE users ADD COLUMN IF NOT EXISTS phone varchar(20)',
    );
    await queryRunner.query(
      'CREATE UNIQUE INDEX IF NOT EXISTS uq_users_phone ON users (phone) WHERE phone IS NOT NULL',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX IF EXISTS uq_users_phone');
    await queryRunner.query('ALTER TABLE users DROP COLUMN IF EXISTS phone');
  }
}
