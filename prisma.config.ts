import { config as loadEnv } from "dotenv";
import { defineConfig, env } from "prisma/config";
import { join } from "node:path";

loadEnv({
  path: join(process.cwd(), ".env"),
  override: true,
});

export default defineConfig({
  schema: "./backend/prisma/schema.prisma",
  migrations: {
    path: "./backend/prisma/migrations",
  },
  datasource: {
    url: env("DIRECT_URL"),
  },
});
