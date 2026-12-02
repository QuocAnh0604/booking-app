import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropStaffScopes1795415917505 implements MigrationInterface {
  name = 'DropStaffScopes1795415917505';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS staff_scopes');
    await queryRunner.query(
      'DROP TYPE IF EXISTS "staff_scopes_scopeType_enum"',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "staff_scopes_scopeType_enum" AS ENUM ('GLOBAL','CATEGORY','VENUE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS staff_scopes (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "userId" uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        "scopeType" "staff_scopes_scopeType_enum" NOT NULL,
        "categoryId" uuid REFERENCES categories(id) ON DELETE CASCADE,
        "venueId" uuid REFERENCES venues(id) ON DELETE CASCADE,
        "createdAt" timestamp NOT NULL DEFAULT now(),
        "updatedAt" timestamp NOT NULL DEFAULT now()
      )
    `);
  }
}
