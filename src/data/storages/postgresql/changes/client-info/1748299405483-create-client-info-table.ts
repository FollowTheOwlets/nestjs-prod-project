import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateClientInfoTable1748299405483 implements MigrationInterface {
  static name = 'CreateClientInfoTable1748299405483';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        CREATE TABLE "${CreateClientInfoTable1748299405483.schemaName}".client_info_entity
        (
            phone                VARCHAR    NOT NULL,
            first_name           VARCHAR    NOT NULL,
            middle_name          VARCHAR    NOT NULL,
            last_name            VARCHAR    NOT NULL,
            birthday_date        VARCHAR    NOT NULL,
            created_at           TIMESTAMP  NOT NULL DEFAULT now(),

            -- Информация о точке
            retail_point         VARCHAR    NOT NULL,
            loyalty_program      VARCHAR    NOT NULL,

            -- Паспортные данные
            series               VARCHAR(4) NOT NULL,
            number               VARCHAR(6) NOT NULL,
            issue_date           VARCHAR    NOT NULL,
            issued_by            VARCHAR    NOT NULL,

            -- Адрес регистрации
            registration_address VARCHAR    NOT NULL,

            -- Составной первичный ключ
            PRIMARY KEY (phone, retail_point, loyalty_program)
        );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE IF EXISTS "${CreateClientInfoTable1748299405483.schemaName}".client_info_entity;
        `);
  }
}
