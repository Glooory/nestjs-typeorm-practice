import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserRoleCol1776240706604 implements MigrationInterface {
  name = "AddUserRoleCol1776240706604";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "role" character varying(50) NOT NULL DEFAULT 'USER'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
  }
}
