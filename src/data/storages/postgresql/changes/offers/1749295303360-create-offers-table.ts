import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOffersTable1749295303360 implements MigrationInterface {
  static name = 'CreateOffersTable1749295303360';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        CREATE TABLE "${CreateOffersTable1749295303360.schemaName}".offer_index
        (
            id              SERIAL PRIMARY KEY,
            client_phone    VARCHAR   NOT NULL,
            number_code     VARCHAR   NOT NULL,
            retail_point    VARCHAR   NOT NULL,
            loyalty_program VARCHAR   NOT NULL,
            has_s3_save     BOOLEAN   NOT NULL,
            is_actual       BOOLEAN            DEFAULT TRUE,
            created_at      TIMESTAMP NOT NULL DEFAULT now()
        );
    `);

    await queryRunner.query(`
        ALTER TABLE "${CreateOffersTable1749295303360.schemaName}".offer_index
            ADD CONSTRAINT uq_offer_unique
                UNIQUE (client_phone, retail_point, loyalty_program, number_code);
    `);

    await queryRunner.query(`
        ALTER TABLE "${CreateOffersTable1749295303360.schemaName}".offer_index
            ADD CONSTRAINT fk_offer_client
                FOREIGN KEY (client_phone, retail_point, loyalty_program)
                    REFERENCES "${CreateOffersTable1749295303360.schemaName}".client_info_entity (phone, retail_point, loyalty_program)
                    ON DELETE CASCADE;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        ALTER TABLE "${CreateOffersTable1749295303360.schemaName}".offer_index
            DROP CONSTRAINT IF EXISTS fk_offer_client;
    `);
    await queryRunner.query(`
        ALTER TABLE "${CreateOffersTable1749295303360.schemaName}".offer_index
            DROP CONSTRAINT IF EXISTS uq_offer_unique;
    `);
    await queryRunner.query(`
        DROP TABLE IF EXISTS "${CreateOffersTable1749295303360.schemaName}".offer_index;
    `);
  }
}
