import { MigrationInterface, QueryRunner } from 'typeorm';

/** Dynamic pricing: per-court surcharges by weekday, time of day and date range (see DB.md). */
export class CreateCourtPricingRules1795415917502 implements MigrationInterface {
  name = 'CreateCourtPricingRules1795415917502';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS court_pricing_rules (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "courtId" uuid NOT NULL REFERENCES courts(id) ON DELETE CASCADE,
      name varchar(100) NOT NULL,
      "surchargePercent" integer NOT NULL CHECK ("surchargePercent" BETWEEN -100 AND 1000),
      "daysOfWeek" smallint[] CHECK ("daysOfWeek" <@ ARRAY[0,1,2,3,4,5,6]::smallint[]),
      "startTime" time, "endTime" time,
      "validFrom" date, "validTo" date,
      "isActive" boolean NOT NULL DEFAULT true,
      "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now(),
      CONSTRAINT chk_pricing_time_pair CHECK (("startTime" IS NULL) = ("endTime" IS NULL)),
      CONSTRAINT chk_pricing_time_range CHECK ("startTime" IS NULL OR "startTime" <> "endTime"),
      CONSTRAINT chk_pricing_date_range CHECK ("validFrom" IS NULL OR "validTo" IS NULL OR "validFrom" <= "validTo")
    )`);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_pricing_court_active ON court_pricing_rules ("courtId", "isActive")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS court_pricing_rules');
  }
}
