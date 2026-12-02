import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRefreshTokens1795415917504 implements MigrationInterface {
  name = 'CreateRefreshTokens1795415917504';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS refresh_tokens (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "userId" uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      "tokenHash" varchar(64) NOT NULL UNIQUE,
      "familyId" varchar(64) NOT NULL,
      "expiresAt" timestamptz NOT NULL,
      "familyExpiresAt" timestamptz NOT NULL,
      "usedAt" timestamptz NULL,
      "revokedAt" timestamptz NULL,
      claims jsonb NULL,
      "createdAt" timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(
      'CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens ("userId")',
    );
    await queryRunner.query(
      'CREATE INDEX IF NOT EXISTS idx_refresh_tokens_family ON refresh_tokens ("familyId")',
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS refresh_tokens');
  }
}
