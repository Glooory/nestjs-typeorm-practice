import path from "node:path";

export const DEFAULT_STAGE = "development";

export const getStage = () => process.env.STAGE ?? DEFAULT_STAGE;

export const getEnvFilePath = () =>
  path.resolve(process.cwd(), `.env.${getStage()}`);
