import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import path from "node:path";
import { DataSourceOptions } from "typeorm";
import { SeederOptions } from "typeorm-extension";
import { ConfigSchema } from "../config.schema";

type DatabaseConfig = Pick<
  ConfigSchema,
  | "POSTGRES_HOST"
  | "POSTGRES_PORT"
  | "POSTGRES_DB"
  | "POSTGRES_USER"
  | "POSTGRES_PASSWORD"
>;

export type TypeOrmConfig = TypeOrmModuleOptions & DataSourceOptions;

export const createTypeOrmOptions = (
  config: DatabaseConfig,
): TypeOrmConfig & SeederOptions => ({
  type: "postgres",
  host: config.POSTGRES_HOST,
  port: config.POSTGRES_PORT,
  database: config.POSTGRES_DB,
  username: config.POSTGRES_USER,
  password: config.POSTGRES_PASSWORD,
  synchronize: false,
  entities: [path.join(__dirname, "..", "**", "*.entity.{ts,js}")],
  migrations: [path.join(__dirname, "migrations", "*.{ts,js}")],
  factories: [path.join(__dirname, "factories", "*.{ts,js}")],
});
