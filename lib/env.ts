import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATA_MODE: z.enum(["mock", "db"]).default("mock"),
  DB_FIXTURES: z.enum(["true", "false"]).default("false"),
  CRON_SECRET: z.string().min(32).optional(),
  RESEND_API_KEY: z.string().optional(),
  UMAMI_WEBSITE_ID: z.string().optional(),
  SENTRY_DSN: z.string().url().optional(),
  ADMIN_PASSWORD_HASH: z.string().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
});

export const env = envSchema.parse(process.env);

export const isMockMode = env.DATA_MODE === "mock";
export const isDemoMode = isMockMode || env.DB_FIXTURES === "true";
export const isDev = env.NODE_ENV === "development";
export const isTest = env.NODE_ENV === "test";
export const isProd = env.NODE_ENV === "production";