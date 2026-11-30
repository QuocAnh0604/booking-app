import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddVenueOperatingHours1795415917503 implements MigrationInterface {
  name = 'AddVenueOperatingHours1795415917503';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE venues ADD COLUMN IF NOT EXISTS "openTime" time`,
    );
    await queryRunner.query(
      `ALTER TABLE venues ADD COLUMN IF NOT EXISTS "closeTime" time`,
    );
    await queryRunner.query(
      `UPDATE venues
       SET "openTime" = COALESCE("openTime", TIME '06:00'),
           "closeTime" = COALESCE("closeTime", TIME '22:00')
       WHERE "openTime" IS NULL OR "closeTime" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE venues
       ALTER COLUMN "openTime" SET DEFAULT TIME '06:00',
       ALTER COLUMN "openTime" SET NOT NULL,
       ALTER COLUMN "closeTime" SET DEFAULT TIME '22:00',
       ALTER COLUMN "closeTime" SET NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE venues DROP CONSTRAINT IF EXISTS chk_venues_operating_hours`,
    );
    await queryRunner.query(
      `ALTER TABLE venues DROP COLUMN IF EXISTS "closeTime"`,
    );
    await queryRunner.query(
      `ALTER TABLE venues DROP COLUMN IF EXISTS "openTime"`,
    );
  }
}
