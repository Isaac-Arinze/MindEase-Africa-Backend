import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration0011697672134567 implements MigrationInterface {
  name = 'InitialMigration0011697672134567';

  public async up(_queryRunner: QueryRunner): Promise<void> {
    // Migration logic will be handled by TypeORM synchronize option
    // This is a placeholder for manual migrations if needed in production
  }

  public async down(_queryRunner: QueryRunner): Promise<void> {
    // Rollback logic for the migration
  }
}
