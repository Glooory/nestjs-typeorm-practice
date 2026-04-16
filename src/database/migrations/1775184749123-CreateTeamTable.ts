import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTeamTable1775184749123 implements MigrationInterface {
  name = "CreateTeamTable1775184749123";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "teams" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying(100) NOT NULL, CONSTRAINT "UQ_48c0c32e6247a2de155baeaf980" UNIQUE ("name"), CONSTRAINT "PK_7e5523774a38b08a6236d322403" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "teams_users_users" ("teamsId" integer NOT NULL, "usersId" integer NOT NULL, CONSTRAINT "PK_ecaa73b8a8383c4b0835baa73e9" PRIMARY KEY ("teamsId", "usersId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_bcc51071c2035715f911d584bb" ON "teams_users_users" ("teamsId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_1eadce14c439c82359363d7dbd" ON "teams_users_users" ("usersId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" ADD CONSTRAINT "FK_bcc51071c2035715f911d584bbf" FOREIGN KEY ("teamsId") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" ADD CONSTRAINT "FK_1eadce14c439c82359363d7dbd7" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" DROP CONSTRAINT "FK_1eadce14c439c82359363d7dbd7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" DROP CONSTRAINT "FK_bcc51071c2035715f911d584bbf"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_1eadce14c439c82359363d7dbd"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_bcc51071c2035715f911d584bb"`,
    );
    await queryRunner.query(`DROP TABLE "teams_users_users"`);
    await queryRunner.query(`DROP TABLE "teams"`);
  }
}
