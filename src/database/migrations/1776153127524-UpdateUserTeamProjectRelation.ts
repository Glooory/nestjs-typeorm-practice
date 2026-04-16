import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateUserTeamProjectRelation1776153127524 implements MigrationInterface {
  name = "UpdateUserTeamProjectRelation1776153127524";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" DROP CONSTRAINT "FK_4e4776c9ce3de6c7aa5f7d09c39"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" DROP CONSTRAINT "FK_d06e7c5b7359e2d2322370ac2ae"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" ADD CONSTRAINT "FK_4e4776c9ce3de6c7aa5f7d09c39" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" ADD CONSTRAINT "FK_d06e7c5b7359e2d2322370ac2ae" FOREIGN KEY ("teamsId") REFERENCES "teams"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" DROP CONSTRAINT "FK_d06e7c5b7359e2d2322370ac2ae"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" DROP CONSTRAINT "FK_4e4776c9ce3de6c7aa5f7d09c39"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_teams_teams" ADD CONSTRAINT "FK_d06e7c5b7359e2d2322370ac2ae" FOREIGN KEY ("teamsId") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects_members_users" ADD CONSTRAINT "FK_4e4776c9ce3de6c7aa5f7d09c39" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }
}
