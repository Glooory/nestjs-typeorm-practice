import { Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import z from "zod";

export const configSchema = z.object({
  STAGE: z.enum(["development", "staging", "production"]),
  PORT: z.coerce.number().optional().default(8080),
  DB_HOST: z.string(),
  DB_PORT: z.coerce.number().optional().default(5432),
  DB_NAME: z.string(),
  DB_PASSWORD: z.string(),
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
