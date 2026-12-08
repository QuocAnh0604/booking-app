import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropDescriptionFromProviders1795415917512 implements MigrationInterface {
  name = 'DropDescriptionFromProviders1795415917512';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE providers DROP COLUMN IF EXISTS description',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE providers ADD COLUMN IF NOT EXISTS description text',
    );
  }
}
