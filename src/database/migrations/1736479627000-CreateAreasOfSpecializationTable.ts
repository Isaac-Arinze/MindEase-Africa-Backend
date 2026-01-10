import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateAreasOfSpecializationTable1736479627000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create areas_of_specialization table
    await queryRunner.createTable(
      new Table({
        name: 'areas_of_specialization',
        schema: 'public',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'name',
            type: 'varchar',
            isUnique: true,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'now()',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'now()',
          },
        ],
      }),
    );

    // Create therapist_specializations junction table
    await queryRunner.createTable(
      new Table({
        name: 'therapist_specializations',
        schema: 'public',
        columns: [
          {
            name: 'therapist_id',
            type: 'uuid',
          },
          {
            name: 'specialization_id',
            type: 'uuid',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['therapist_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
          {
            columnNames: ['specialization_id'],
            referencedTableName: 'areas_of_specialization',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
    );

    // Create composite primary key for junction table
    await queryRunner.createPrimaryKey('therapist_specializations', ['therapist_id', 'specialization_id']);

    // Create indexes for better performance
    await queryRunner.query(`
      CREATE INDEX "IDX_therapist_specializations_therapist_id" ON "public"."therapist_specializations" ("therapist_id");
      CREATE INDEX "IDX_therapist_specializations_specialization_id" ON "public"."therapist_specializations" ("specialization_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop junction table (this will also drop indexes and primary key)
    await queryRunner.dropTable('therapist_specializations');

    // Drop areas_of_specialization table
    await queryRunner.dropTable('areas_of_specialization');
  }
}
