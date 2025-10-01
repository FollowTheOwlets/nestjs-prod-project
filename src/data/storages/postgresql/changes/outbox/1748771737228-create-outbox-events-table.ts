import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOutboxEventsTable1748771737228 implements MigrationInterface {
  static name = 'CreateOutboxEventsTable1748771737228';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
        CREATE TABLE "${CreateOutboxEventsTable1748771737228.schemaName}".outbox_events
        (
            uuid         UUID PRIMARY KEY,
            event_type   VARCHAR   NOT NULL,
            args         JSONB     NOT NULL,
            created_at   TIMESTAMP NOT NULL DEFAULT now(),
            processed_at TIMESTAMP,
            error        JSONB,
            retry_count  INTEGER   NOT NULL DEFAULT 0,
            disabled     BOOL      NOT NULL DEFAULT false
        );
    `);

    await queryRunner.query(`
            CREATE INDEX "IDX_OUTBOX_EVENTS_PROCESSED_AT"
                ON "${CreateOutboxEventsTable1748771737228.schemaName}".outbox_events (processed_at);
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP INDEX IF EXISTS "${CreateOutboxEventsTable1748771737228.schemaName}"."IDX_OUTBOX_EVENTS_PROCESSED_AT";
        `);

    await queryRunner.query(`
            DROP TABLE IF EXISTS "${CreateOutboxEventsTable1748771737228.schemaName}".outbox_events;
        `);
  }
}
