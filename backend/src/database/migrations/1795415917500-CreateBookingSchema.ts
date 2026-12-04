import { MigrationInterface, QueryRunner } from 'typeorm';

/** Creates the schema described in DB.md for a fresh PostgreSQL database. */
export class CreateBookingSchema1795415917500 implements MigrationInterface {
  name = 'CreateBookingSchema1795415917500';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "users_role_enum" AS ENUM ('CUSTOMER','STAFF','ADMIN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "venues_status_enum" AS ENUM ('ACTIVE','INACTIVE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "courts_status_enum" AS ENUM ('ACTIVE','INACTIVE','MAINTENANCE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "bookings_status_enum" AS ENUM ('HELD','PENDING','CONFIRMED','REJECTED','CANCELLED','EXPIRED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );
    await queryRunner.query(
      `DO $$ BEGIN CREATE TYPE "staff_scopes_scopeType_enum" AS ENUM ('GLOBAL','CATEGORY','VENUE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
    );

    await queryRunner.query(`CREATE TABLE IF NOT EXISTS users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "fullName" varchar(255) NOT NULL,
      email varchar(255) UNIQUE NOT NULL, phone varchar(20) UNIQUE NOT NULL, "passwordHash" text NOT NULL,
      role "users_role_enum" NOT NULL DEFAULT 'CUSTOMER',
      "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS providers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name varchar(255) NOT NULL,
      address varchar(255) NOT NULL, "phoneNumber" varchar(30), description text, "imageUrl" varchar(500),
      "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS categories (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), slug varchar(100) UNIQUE NOT NULL,
      name varchar(255) NOT NULL, description text,
      "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS venues (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "providerId" uuid NOT NULL REFERENCES providers(id) ON DELETE RESTRICT,
      name varchar(255) NOT NULL, address varchar(500) NOT NULL, "phoneNumber" varchar(30), description text, "imageUrl" varchar(500),
      status "venues_status_enum" NOT NULL DEFAULT 'ACTIVE', "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_venues_provider_name UNIQUE ("providerId", name)
    )`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS courts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "venueId" uuid NOT NULL REFERENCES venues(id) ON DELETE RESTRICT,
      "categoryId" uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT, name varchar(255) NOT NULL,
      description text, "basePrice" integer NOT NULL DEFAULT 0 CHECK ("basePrice" >= 0), capacity integer NOT NULL DEFAULT 1 CHECK (capacity >= 1),
      status "courts_status_enum" NOT NULL DEFAULT 'ACTIVE', "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_courts_venue_name UNIQUE ("venueId", name)
    )`);
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS bookings (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "userId" uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
      "courtId" uuid NOT NULL REFERENCES courts(id) ON DELETE RESTRICT, "startAt" timestamptz NOT NULL, "endAt" timestamptz NOT NULL,
      quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1), "unitPrice" decimal(12,2) NOT NULL, "totalPrice" decimal(12,2) NOT NULL,
      status "bookings_status_enum" NOT NULL DEFAULT 'PENDING', "expiresAt" timestamptz, note text,
      "cancelledAt" timestamptz, "cancellationFee" decimal(12,2), "confirmedAt" timestamptz, "rejectedAt" timestamptz, "rejectionReason" text,
      "createdAt" timestamptz NOT NULL DEFAULT now(), "updatedAt" timestamptz NOT NULL DEFAULT now()
    )`);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_bookings_court_time ON bookings ("courtId", "startAt", "endAt")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_bookings_user_created ON bookings ("userId", "createdAt" DESC)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON bookings (status, "createdAt" DESC)`,
    );
    await queryRunner.query(`CREATE TABLE IF NOT EXISTS staff_scopes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), "userId" uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      "scopeType" "staff_scopes_scopeType_enum" NOT NULL, "categoryId" uuid REFERENCES categories(id) ON DELETE CASCADE,
      "venueId" uuid REFERENCES venues(id) ON DELETE CASCADE, "createdAt" timestamp NOT NULL DEFAULT now(), "updatedAt" timestamp NOT NULL DEFAULT now(),
      CONSTRAINT chk_staff_scope CHECK (("scopeType" = 'GLOBAL' AND "categoryId" IS NULL AND "venueId" IS NULL)
        OR ("scopeType" = 'CATEGORY' AND "categoryId" IS NOT NULL AND "venueId" IS NULL)
        OR ("scopeType" = 'VENUE' AND "venueId" IS NOT NULL AND "categoryId" IS NULL))
    )`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS uq_scope_global ON staff_scopes ("userId") WHERE "scopeType" = 'GLOBAL'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS uq_scope_category ON staff_scopes ("userId", "categoryId") WHERE "scopeType" = 'CATEGORY'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS uq_scope_venue ON staff_scopes ("userId", "venueId") WHERE "scopeType" = 'VENUE'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS staff_scopes');
    await queryRunner.query('DROP TABLE IF EXISTS bookings');
    await queryRunner.query('DROP TABLE IF EXISTS courts');
    await queryRunner.query('DROP TABLE IF EXISTS venues');
    await queryRunner.query('DROP TABLE IF EXISTS categories');
    await queryRunner.query('DROP TABLE IF EXISTS providers');
    await queryRunner.query('DROP TABLE IF EXISTS users');
  }
}
