import { MigrationInterface, QueryRunner } from 'typeorm';

export class RecreateAllTables1729800000000 implements MigrationInterface {
  name = 'RecreateAllTables1729800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create enum for user roles
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."users_role_enum" AS ENUM('user', 'therapist', 'caregiver', 'ngo', 'admin');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create profiles table first (no dependencies)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "profiles" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "firstName" character varying NOT NULL,
        "lastName" character varying NOT NULL,
        "phone" character varying,
        "dateOfBirth" date,
        "gender" character varying,
        "country" character varying,
        "city" character varying,
        "state" character varying,
        "avatarUrl" character varying,
        "bio" text,
        "timezone" character varying,
        "language" character varying,
        "roleSpecificData" jsonb,
        "isProfileComplete" boolean NOT NULL DEFAULT false,
        "completionPercentage" integer NOT NULL DEFAULT 0,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_profiles_id" PRIMARY KEY ("id")
      )
    `);

    // Create users table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "username" character varying(50) NOT NULL,
        "password" character varying,
        "role" "public"."users_role_enum" NOT NULL DEFAULT 'user',
        "isVerified" boolean NOT NULL DEFAULT false,
        "isActive" boolean NOT NULL DEFAULT true,
        "oauthProvider" character varying,
        "oauthId" character varying,
        "refreshToken" character varying,
        "resetToken" character varying,
        "verificationToken" character varying,
        "verificationOtp" character varying(64),
        "verificationOtpExpiry" TIMESTAMP,
        "resetOtp" character varying(64),
        "resetOtpExpiry" TIMESTAMP,
        "lastLogin" TIMESTAMP,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "profileId" uuid,
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "UQ_users_username" UNIQUE ("username"),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      )
    `);

    // Add foreign key constraint
    await queryRunner.query(`
      DO $$ BEGIN
        ALTER TABLE "users" 
        ADD CONSTRAINT "FK_users_profileId" 
        FOREIGN KEY ("profileId") 
        REFERENCES "profiles"("id") 
        ON DELETE NO ACTION 
        ON UPDATE NO ACTION;
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Create indexes for performance
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_users_email" ON "users" ("email")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_users_username" ON "users" ("username")
    `);

    console.log('✅ Migration: Recreated users and profiles tables');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop in reverse order
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_username"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_users_email"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "FK_users_profileId"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "profiles"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."users_role_enum"`);

    console.log('✅ Rollback: Dropped users and profiles tables');
  }
}
