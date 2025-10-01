import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAccountTable1748299455164 implements MigrationInterface {
  static name = 'CreateAccountTable1748299455164';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        CREATE TABLE "${CreateAccountTable1748299455164.schemaName}".account_entity
        (
            id              SERIAL PRIMARY KEY,
            cost            NUMERIC   NOT NULL,
            name            TEXT      NOT NULL,
            state           SMALLINT  NOT NULL,
            type            SMALLINT  NOT NULL,
            created_at      TIMESTAMP NOT NULL DEFAULT now(),
            client_phone    VARCHAR   NOT NULL,
            retail_point    VARCHAR   NOT NULL,
            loyalty_program VARCHAR   NOT NULL
        );
    `);

    await queryRunner.query(`
        ALTER TABLE "${CreateAccountTable1748299455164.schemaName}".account_entity
            ADD CONSTRAINT fk_account_user
                FOREIGN KEY (client_phone, retail_point, loyalty_program)
                    REFERENCES "${CreateAccountTable1748299455164.schemaName}".client_info_entity (phone, retail_point, loyalty_program)
                    ON DELETE CASCADE;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        ALTER TABLE "${CreateAccountTable1748299455164.schemaName}".account_entity
            DROP CONSTRAINT IF EXISTS fk_account_user;
    `);
    await queryRunner.query(`
        DROP TABLE IF EXISTS "${CreateAccountTable1748299455164.schemaName}".account;
    `);
  }
}
