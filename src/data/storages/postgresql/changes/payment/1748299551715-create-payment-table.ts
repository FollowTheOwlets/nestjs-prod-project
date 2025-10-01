import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePaymentTable1748299551715 implements MigrationInterface {
  static name = 'CreatePaymentTable1748299551715';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "${CreatePaymentTable1748299551715.schemaName}".payment_of_account_entity
            (
                id             SERIAL PRIMARY KEY,
                account_id     INT       NOT NULL,
                act_id         INT,
                planned_date   TIMESTAMP NOT NULL,
                cost           NUMERIC   NOT NULL,
                status         SMALLINT  NOT NULL,
                payment_number INT       NOT NULL,
                payment_at     TIMESTAMP,
                created_at     TIMESTAMP NOT NULL DEFAULT now()
            );
        `);
    await queryRunner.query(`
            ALTER TABLE "${CreatePaymentTable1748299551715.schemaName}".payment_of_account_entity
                ADD CONSTRAINT fk_pay_account
                    FOREIGN KEY (account_id)
                        REFERENCES "${CreatePaymentTable1748299551715.schemaName}".account_entity (id)
                        ON DELETE CASCADE;
        `);
    await queryRunner.query(`
            ALTER TABLE "${CreatePaymentTable1748299551715.schemaName}".payment_of_account_entity
                ADD CONSTRAINT fk_pay_act
                    FOREIGN KEY (act_id)
                        REFERENCES "${CreatePaymentTable1748299551715.schemaName}".act_entity (id)
                        ON DELETE SET NULL;
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "${CreatePaymentTable1748299551715.schemaName}".payment_of_account_entity
                DROP CONSTRAINT IF EXISTS fk_pay_act;
        `);
    await queryRunner.query(`
            ALTER TABLE "${CreatePaymentTable1748299551715.schemaName}".payment_of_account_entity
                DROP CONSTRAINT IF EXISTS fk_pay_account;
        `);
    await queryRunner.query(`
            DROP TABLE IF EXISTS "${CreatePaymentTable1748299551715.schemaName}".payment_of_account_entity;
        `);
  }
}
