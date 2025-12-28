import { MigrationInterface, QueryRunner } from "typeorm";

export class AddKycRejectionReason1732345678901 implements MigrationInterface {
    name = 'AddKycRejectionReason1732345678901';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "users" 
            ADD COLUMN IF NOT EXISTS "kyc_rejection_reason" text;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "users" 
            DROP COLUMN IF EXISTS "kyc_rejection_reason";
        `);
    }
}
