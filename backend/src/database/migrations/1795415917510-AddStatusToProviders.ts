import { MigrationInterface, QueryRunner } from 'typeorm';

/** Providers can be hidden; a hidden provider hides its venues and courts from customers. */
export class AddStatusToProviders1795415917510 implements MigrationInterface {
  name = 'AddStatusToProviders1795415917510';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "providers_status_enum" AS ENUM ('ACTIVE', 'INACTIVE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(
      `ALTER TABLE providers ADD COLUMN IF NOT EXISTS status "providers_status_enum" NOT NULL DEFAULT 'ACTIVE'`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE providers DROP COLUMN IF EXISTS status',
    );
    await queryRunner.query('DROP TYPE IF EXISTS "providers_status_enum"');
  }
}
