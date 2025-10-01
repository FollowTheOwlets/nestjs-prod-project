import { MigrationInterface, QueryRunner } from 'typeorm';

export class SplitClientInfoIntoSubtypeTables1757489297182 implements MigrationInterface {
  static name = 'SplitClientInfoIntoSubtypeTables1757489297182';
  static schemaName = process.env.PG_SCHEMA;

  public async up(queryRunner: QueryRunner): Promise<void> {
    const schema = SplitClientInfoIntoSubtypeTables1757489297182.schemaName;

    // 0) Функция для UUID (pgcrypto -> gen_random_uuid() = RFC4122 v4)
    await queryRunner.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto') THEN
          CREATE EXTENSION "pgcrypto";
        END IF;
      END$$;
    `);

    // 1) Тип перечисления для "старшей" таблицы
    await queryRunner.query(`
      CREATE TYPE "${schema}".client_account_type AS ENUM ('FL', 'UL', 'IP');
    `);

    // 2) Добавляем UUID (скрытый id) + UNIQUE + CHECK на v4
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            ADD COLUMN uuid UUID;
    `);
    await queryRunner.query(`
        UPDATE "${schema}".client_info_entity
        SET uuid = gen_random_uuid()
        WHERE uuid IS NULL;
    `);
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            ALTER COLUMN uuid SET NOT NULL,
            ALTER COLUMN uuid SET DEFAULT gen_random_uuid();
    `);
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            ADD CONSTRAINT uq_client_info_uuid UNIQUE (uuid);
    `);

    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            ADD CONSTRAINT ck_client_info_uuid_v4 CHECK (
                substring(uuid::text from 15 for 1) = '4'
                    AND substring(uuid::text from 20 for 1) IN ('8', '9', 'a', 'b')
                );
    `);

    // 3) Добавляем колонку account_type в родительскую таблицу
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            ADD COLUMN account_type "${schema}".client_account_type;
    `);

    // 4) Устанавливаем тип для существующих записей и делаем NOT NULL
    await queryRunner.query(`
        UPDATE "${schema}".client_info_entity
        SET account_type = 'FL'
        WHERE account_type IS NULL;
    `);
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            ALTER COLUMN account_type SET NOT NULL;
    `);

    // 5) Таблица для ФЛ (1:1 по составному PK). Типы ключей = типам родителя.
    await queryRunner.query(`
        CREATE TABLE "${schema}".client_fl_info_entity
        (
            phone                VARCHAR NOT NULL,
            retail_point         TEXT    NOT NULL,
            loyalty_program      TEXT    NOT NULL,

            first_name           VARCHAR NOT NULL,
            middle_name          VARCHAR NOT NULL,
            last_name            VARCHAR NOT NULL,
            birthday_date        VARCHAR NOT NULL,
            series               CHAR(4) NOT NULL CHECK (series ~ '^[0-9]{4}$'),
            number               CHAR(6) NOT NULL CHECK (number ~ '^[0-9]{6}$'),
            issue_date           VARCHAR NOT NULL,
            issued_by            VARCHAR NOT NULL,

            registration_address VARCHAR NOT NULL,

            PRIMARY KEY (phone, retail_point, loyalty_program),
            CONSTRAINT fk_fl_client_info
                FOREIGN KEY (phone, retail_point, loyalty_program)
                    REFERENCES "${schema}".client_info_entity (phone, retail_point, loyalty_program)
                    ON UPDATE CASCADE
                    ON DELETE CASCADE
        );
    `);

    // 6) Таблица для ЮЛ (1:1)
    await queryRunner.query(`
        CREATE TABLE "${schema}".client_ul_info_entity
        (
            phone                 VARCHAR      NOT NULL,
            retail_point          TEXT         NOT NULL,
            loyalty_program       TEXT         NOT NULL,

            entity_form           VARCHAR(32)  NOT NULL,
            full_name             VARCHAR      NOT NULL,
            inn                   CHAR(10)     NOT NULL CHECK (inn ~ '^[0-9]{10}$'),
            kpp                   CHAR(9)      NOT NULL CHECK (kpp ~ '^[0-9]{9}$'),
            ogrn                  CHAR(13)     NOT NULL CHECK (ogrn ~ '^[0-9]{13}$'),
            legal_address         VARCHAR(512) NOT NULL,
            signer_position       VARCHAR      NOT NULL,
            signer_fio            VARCHAR      NOT NULL,
            acting_on             TEXT         NOT NULL,
            settlement_account    CHAR(20)     NOT NULL CHECK (settlement_account ~ '^[0-9]{20}$'),
            bank_bik              CHAR(9)      NOT NULL CHECK (bank_bik ~ '^[0-9]{9}$'),
            bank_name             VARCHAR      NOT NULL,
            correspondent_account CHAR(20)     NOT NULL CHECK (correspondent_account ~ '^[0-9]{20}$'),

            PRIMARY KEY (phone, retail_point, loyalty_program),
            CONSTRAINT fk_ul_client_info
                FOREIGN KEY (phone, retail_point, loyalty_program)
                    REFERENCES "${schema}".client_info_entity (phone, retail_point, loyalty_program)
                    ON UPDATE CASCADE
                    ON DELETE CASCADE
        );
    `);

    // 7) Таблица для ИП (1:1)
    await queryRunner.query(`
        CREATE TABLE "${schema}".client_ip_info_entity
        (
            phone                 VARCHAR    NOT NULL,
            retail_point          TEXT       NOT NULL,
            loyalty_program       TEXT       NOT NULL,

            entity_form           VARCHAR(8) NOT NULL DEFAULT 'ИП',
            full_name             VARCHAR    NOT NULL,
            inn                   CHAR(12)   NOT NULL CHECK (inn ~ '^[0-9]{12}$'),
            ogrnip                CHAR(15)   NOT NULL CHECK (ogrnip ~ '^[0-9]{15}$'),
            registration_address  VARCHAR    NOT NULL,
            settlement_account    CHAR(20)   NOT NULL CHECK (settlement_account ~ '^[0-9]{20}$'),
            bank_bik              CHAR(9)    NOT NULL CHECK (bank_bik ~ '^[0-9]{9}$'),
            bank_name             VARCHAR    NOT NULL,
            correspondent_account CHAR(20)   NOT NULL CHECK (correspondent_account ~ '^[0-9]{20}$'),

            PRIMARY KEY (phone, retail_point, loyalty_program),
            CONSTRAINT fk_ip_client_info
                FOREIGN KEY (phone, retail_point, loyalty_program)
                    REFERENCES "${schema}".client_info_entity (phone, retail_point, loyalty_program)
                    ON UPDATE CASCADE
                    ON DELETE CASCADE
        );
    `);

    // 8) Перенос данных ФЛ
    await queryRunner.query(`
        INSERT INTO "${schema}".client_fl_info_entity
        (phone, retail_point, loyalty_program, first_name, middle_name, last_name, birthday_date, series, number,
         issue_date, issued_by, registration_address)
        SELECT phone,
               retail_point,
               loyalty_program,
               first_name,
               middle_name,
               last_name,
               birthday_date,
               series,
               number,
               issue_date,
               issued_by,
               registration_address
        FROM "${schema}".client_info_entity;
    `);

    // 9) Чистим родителя — удаляем ФЛ-поля
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            DROP COLUMN first_name,
            DROP COLUMN middle_name,
            DROP COLUMN last_name,
            DROP COLUMN birthday_date,
            DROP COLUMN series,
            DROP COLUMN number,
            DROP COLUMN issue_date,
            DROP COLUMN issued_by,
            DROP COLUMN registration_address;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const schema = SplitClientInfoIntoSubtypeTables1757489297182.schemaName;

    // Вернём ФЛ-поля в родителя (nullable)
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            ADD COLUMN first_name           VARCHAR,
            ADD COLUMN middle_name          VARCHAR,
            ADD COLUMN last_name            VARCHAR,
            ADD COLUMN birthday_date        VARCHAR,
            ADD COLUMN series               VARCHAR(4),
            ADD COLUMN number               VARCHAR(6),
            ADD COLUMN issue_date           VARCHAR,
            ADD COLUMN issued_by            VARCHAR,
            ADD COLUMN registration_address VARCHAR;
    `);

    // Восстановим данные для FL
    await queryRunner.query(`
        UPDATE "${schema}".client_info_entity ci
        SET first_name           = fl.first_name,
            middle_name          = fl.middle_name,
            last_name            = fl.last_name,
            birthday_date        = fl.birthday_date,
            series               = fl.series,
            number               = fl.number,
            issue_date           = fl.issue_date,
            issued_by            = fl.issued_by,
            registration_address = fl.registration_address
        FROM "${schema}".client_fl_info_entity fl
        WHERE ci.phone = fl.phone
          AND ci.retail_point = fl.retail_point
          AND ci.loyalty_program = fl.loyalty_program
          AND ci.account_type = 'FL';
    `);

    // Дочерние таблицы
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}".client_ip_info_entity;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}".client_ul_info_entity;`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schema}".client_fl_info_entity;`);

    // account_type
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            DROP COLUMN account_type;
    `);
    await queryRunner.query(`
      DROP TYPE IF EXISTS "${schema}".client_account_type;
    `);

    // UUID.constraints
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            DROP CONSTRAINT IF EXISTS ck_client_info_uuid_v4;
    `);
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            DROP CONSTRAINT IF EXISTS uq_client_info_uuid;
    `);
    await queryRunner.query(`
        ALTER TABLE "${schema}".client_info_entity
            DROP COLUMN IF EXISTS uuid;
    `);
    // pgcrypto оставляем.
  }
}
