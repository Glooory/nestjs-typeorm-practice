import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateProjectsTable1775546952840 implements MigrationInterface {
  name = "CreateProjectsTable1775546952840";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "projects" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(100) NOT NULL, "start_at" TIMESTAMP WITH TIME ZONE, "end_at" TIMESTAMP WITH TIME ZONE, "created_by_id" integer, CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "projects_members_users" ("projectsId" integer NOT NULL, "usersId" integer NOT NULL, CONSTRAINT "PK_43011a8c72d253c5efcf4c0a9fa" PRIMARY KEY ("projectsId", "usersId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f12d2be7201e8079ff063745da" ON "projects_members_users" ("projectsId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_4e4776c9ce3de6c7aa5f7d09c3" ON "projects_members_users" ("usersId") `,
    );
    await queryRunner.query(
      `CREATE TABLE "projects_teams_teams" ("projectsId" integer NOT NULL, "teamsId" integer NOT NULL, CONSTRAINT "PK_ffc7901603c8f841f645500d91c" PRIMARY KEY ("projectsId", "teamsId"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0e42fda5c817add5b880936f57" ON "projects_teams_teams" ("projectsId") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d06e7c5b7359e2d2322370ac2a" ON "projects_teams_teams" ("teamsId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "FK_c24760a4c22a838d6a8eb1fdc3a" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" ADD CONSTRAINT "FK_f12d2be7201e8079ff063745da5" FOREIGN KEY ("projectsId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" ADD CONSTRAINT "FK_4e4776c9ce3de6c7aa5f7d09c39" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" ADD CONSTRAINT "FK_0e42fda5c817add5b880936f579" FOREIGN KEY ("projectsId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" ADD CONSTRAINT "FK_d06e7c5b7359e2d2322370ac2ae" FOREIGN KEY ("teamsId") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" DROP CONSTRAINT "FK_d06e7c5b7359e2d2322370ac2ae"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" DROP CONSTRAINT "FK_0e42fda5c817add5b880936f579"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" DROP CONSTRAINT "FK_4e4776c9ce3de6c7aa5f7d09c39"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" DROP CONSTRAINT "FK_f12d2be7201e8079ff063745da5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT "FK_c24760a4c22a838d6a8eb1fdc3a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d06e7c5b7359e2d2322370ac2a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_0e42fda5c817add5b880936f57"`,
    );
    await queryRunner.query(`DROP TABLE "projects_teams_teams"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_4e4776c9ce3de6c7aa5f7d09c3"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f12d2be7201e8079ff063745da"`,
    );
    await queryRunner.query(`DROP TABLE "projects_members_users"`);
    await queryRunner.query(`DROP TABLE "projects"`);
  }
}
