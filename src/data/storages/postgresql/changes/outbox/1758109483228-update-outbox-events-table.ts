import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateOutboxEventsTable1758109483228 implements MigrationInterface {
  static name = 'UpdateOutboxEventsTable1758109483228';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        ALTER TABLE "${UpdateOutboxEventsTable1758109483228.schemaName}".outbox_events
            ADD status SMALLINT NOT NULL DEFAULT 0,
            ADD updated_at   TIMESTAMP NOT NULL DEFAULT now();
    `);

    await queryRunner.query(`
      UPDATE "${UpdateOutboxEventsTable1758109483228.schemaName}".outbox_events
      SET status = 2, updated_at = now();
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        ALTER TABLE "${UpdateOutboxEventsTable1758109483228.schemaName}".outbox_events
            DROP COLUMN status,
            DROP COLUMN updated_at;
    `);
  }
}
