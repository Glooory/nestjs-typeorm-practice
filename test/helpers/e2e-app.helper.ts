import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import * as dotenv from "dotenv";
import { Client } from "pg";
import { DataSource, Repository } from "typeorm";
import { AppModule } from "../../src/app.module";
import { configureApp } from "../../src/bootstrap/app-bootstrap";
import { validateConfig } from "../../src/config.schema";
import { getEnvFilePath } from "../../src/config/environment";
import { Project } from "../../src/projects/project.entity";
import { Task } from "../../src/tasks/task.entity";
import { Team } from "../../src/teams/team.entity";
import { User } from "../../src/users/user.entity";

export interface E2eTestContext {
  app: INestApplication;
  httpServer: ReturnType<INestApplication["getHttpServer"]>;
  dataSource: DataSource;
  userRepository: Repository<User>;
  teamRepository: Repository<Team>;
  projectRepository: Repository<Project>;
  taskRepository: Repository<Task>;
}

function loadTestConfig() {
  process.env.STAGE ??= "test";

  dotenv.config({
    path: getEnvFilePath(),
    override: false,
  });

  return validateConfig(process.env);
}

function quoteIdentifier(identifier: string) {
  return `"${identifier.replace(/"/g, "\"\"")}"`;
}

async function ensureTestDatabaseExists() {
  const config = loadTestConfig();
  const client = new Client({
    host: config.POSTGRES_HOST,
    port: config.POSTGRES_PORT,
    user: config.POSTGRES_USER,
    password: config.POSTGRES_PASSWORD,
    database: "postgres",
  });

  await client.connect();

  try {
    const result = await client.query<{ exists: boolean }>(
      "SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname = $1) AS exists",
      [config.POSTGRES_DB],
    );

    if (!result.rows[0]?.exists) {
      await client.query(`CREATE DATABASE ${quoteIdentifier(config.POSTGRES_DB)}`);
    }
  } finally {
    await client.end();
  }
}

export async function bootstrapTestApp(): Promise<E2eTestContext> {
  await ensureTestDatabaseExists();

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication();
  await configureApp(app);
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();
  await clearDatabase(dataSource);

  return {
    app,
    httpServer: app.getHttpServer(),
    dataSource,
    userRepository: dataSource.getRepository(User),
    teamRepository: dataSource.getRepository(Team),
    projectRepository: dataSource.getRepository(Project),
    taskRepository: dataSource.getRepository(Task),
  };
}

export async function clearDatabase(dataSource: DataSource): Promise<void> {
  const tables = (await dataSource.query(
    `
      SELECT tablename
      FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename <> 'migrations'
    `,
  )) as Array<{ tablename: string }>;

  if (tables.length < 1) {
    return;
  }

  const tableList = tables
    .map(({ tablename }) => `"public".${quoteIdentifier(tablename)}`)
    .join(", ");

  await dataSource.query(
    `TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE;`,
  );
}

export async function closeTestApp(context: E2eTestContext): Promise<void> {
  if (context?.app) {
    await context.app.close();
  }
}
