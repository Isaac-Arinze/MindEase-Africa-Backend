import { MigrationInterface, QueryRunner, TableColumn, Index } from 'typeorm';

export class AddCategoryToAreasOfSpecialization1736479630000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add category column to areas_of_specialization table
    await queryRunner.addColumn(
      'areas_of_specialization',
      new TableColumn({
        name: 'category',
        type: 'varchar',
        length: '20',
        isNullable: false,
        default: "'therapist'",
      }),
    );

    // Create index on category for better query performance
    await queryRunner.query(`
      CREATE INDEX "IDX_areas_of_specialization_category" ON "public"."areas_of_specialization" ("category")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.dropIndex('areas_of_specialization', 'IDX_areas_of_specialization_category');

    // Drop category column
    await queryRunner.dropColumn('areas_of_specialization', 'category');
  }
}
