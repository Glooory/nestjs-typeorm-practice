import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateUserTeamsRelation1776149962715 implements MigrationInterface {
  name = "UpdateUserTeamsRelation1776149962715";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" DROP CONSTRAINT "FK_1eadce14c439c82359363d7dbd7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" ADD CONSTRAINT "FK_1eadce14c439c82359363d7dbd7" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" DROP CONSTRAINT "FK_1eadce14c439c82359363d7dbd7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "teams_users_users" ADD CONSTRAINT "FK_1eadce14c439c82359363d7dbd7" FOREIGN KEY ("usersId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }
}
