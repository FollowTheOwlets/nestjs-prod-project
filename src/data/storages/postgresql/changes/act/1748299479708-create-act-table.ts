import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateActTable1748299479708 implements MigrationInterface {
  static name = 'CreateActTable1748299479708';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "${CreateActTable1748299479708.schemaName}".act_entity
            (
                id         SERIAL PRIMARY KEY,
                status     SMALLINT  NOT NULL,
                sign_at    TIMESTAMP,
                given_at    TIMESTAMP,
                created_at TIMESTAMP NOT NULL DEFAULT now()
            );
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE IF EXISTS "${CreateActTable1748299479708.schemaName}".act_entity;
        `);
  }
}
