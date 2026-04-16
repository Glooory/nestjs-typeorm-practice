import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import z from "zod";

export const configSchema = z.object({
  STAGE: z.enum(["development", "test", "staging", "production"]),
  PORT: z.coerce.number().optional().default(3001),
  JWT_SECRET: z.string(),
  POSTGRES_HOST: z.string(),
  POSTGRES_PORT: z.coerce.number().optional().default(5432),
  POSTGRES_DB: z.string(),
  POSTGRES_USER: z.string(),
  POSTGRES_PASSWORD: z.string(),
});

export type ConfigSchema = z.infer<typeof configSchema>;

export const validateConfig = (config: Record<string, unknown>) => {
  try {
    const validated = configSchema.parse(config);
    return validated;
  } catch (e) {
    if (e instanceof z.ZodError) {
      Logger.error(
        `Validate ENV Config ${e.issues.map((issue) => issue.path).join(", ")} failed.`,
      );
    }
    throw e;
  }
};

export type IConfigService = ConfigService<ConfigSchema>;
