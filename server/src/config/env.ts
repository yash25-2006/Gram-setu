import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { z } from 'zod';

// Resolve project root .env consistently regardless of execution working directory
const baseDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();

const candidatePaths = [
  path.resolve(baseDir, '../../../.env'), // swigg/.env from server/src/config or server/dist/config
  path.resolve(baseDir, '../../.env'),    // swigg/.env from server/src or server/dist
  path.resolve(baseDir, '../.env'),       // swigg/.env from server
  path.resolve(process.cwd(), '.env'),     // current directory if executed from project root (swigg/)
  path.resolve(process.cwd(), '../.env'),  // parent directory if executed from swigg/server
  path.resolve(process.cwd(), 'swigg/.env'),// repo root execution
];

let loadedPath: string | undefined;
for (const p of candidatePaths) {
  if (fs.existsSync(p)) {
    dotenv.config({ path: p });
    loadedPath = p;
    break;
  }
}

if (!loadedPath) {
  // Fallback to standard dotenv loading (e.g. process environment injection in containers/CI)
  dotenv.config();
}

const envSchema = z.object({
  PORT: z.string().default('5000').transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/gramsetu_db?schema=public'),
  JWT_SECRET: z.string().default('dev-secret-gram-setu-key'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  DEV_OTP_MODE: z.string().default('true').transform((val) => val === 'true'),
  DEV_STATIC_OTP: z.string().default('123456'),
  USE_SAMPLE_DATA: z.string().default('false').transform((val) => val === 'true'),
  DEFAULT_PLATFORM_COMMISSION_PERCENT: z.string().default('10.0').transform((val) => parseFloat(val)),
  DEFAULT_BASE_DELIVERY_FEE: z.string().default('25.0').transform((val) => parseFloat(val)),
  DEFAULT_PER_KM_FEE: z.string().default('5.0').transform((val) => parseFloat(val)),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment variables configuration:', parsedEnv.error.format());
  process.exit(1);
}

export const env = parsedEnv.data;
