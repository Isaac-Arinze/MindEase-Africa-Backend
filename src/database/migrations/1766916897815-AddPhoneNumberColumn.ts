import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPhoneNumberColumn1766916897815 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check if phone_number column already exists
        const table = await queryRunner.getTable('profiles');
        const hasPhoneNumber = table?.columns.find((col) => col.name === 'phone_number');

        // Add phone_number column if it doesn't exist
        if (!hasPhoneNumber) {
            await queryRunner.query(`
                ALTER TABLE "profiles"
                ADD COLUMN "phone_number" character varying
            `);
            console.log('✅ Added phone_number column to profiles table');
        } else {
            console.log('⚠️ phone_number column already exists in profiles table');
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Check if phone_number column exists
        const table = await queryRunner.getTable('profiles');
        const hasPhoneNumber = table?.columns.find((col) => col.name === 'phone_number');

        // Drop phone_number column if it exists
        if (hasPhoneNumber) {
            await queryRunner.query(`
                ALTER TABLE "profiles"
                DROP COLUMN "phone_number"
            `);
            console.log('✅ Dropped phone_number column from profiles table');
        } else {
            console.log('⚠️ phone_number column does not exist in profiles table');
        }
    }

}
