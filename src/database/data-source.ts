import "reflect-metadata";
import * as dotenv from "dotenv";
import { getEnvFilePath } from "../config/environment";
import { DataSource } from "typeorm";
import { validateConfig } from "../config.schema";
import { createTypeOrmOptions } from "./typeorm.config";

dotenv.config({
  path: getEnvFilePath(),
});

const config = validateConfig(process.env);

export default new DataSource(createTypeOrmOptions(config));
