import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8080),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().min(1),
  FRONTEND_ORIGIN: z.string().url().default('http://localhost:4000'),
  SESSION_COOKIE_SAME_SITE: z.enum(['lax', 'none', 'strict']).optional(),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().max(90).default(14),
  ACCOUNT_SETUP_TTL_MINUTES: z.coerce.number().int().positive().max(1440).default(60),
  EMAIL_PROVIDER: z.enum(['console', 'resend']).default('console'),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default('X2-iDoc <onboarding@resend.dev>'),
});

export const config = schema.superRefine((value, context) => {
  if (value.EMAIL_PROVIDER === 'resend' && !value.RESEND_API_KEY) {
    context.addIssue({ code: 'custom', path: ['RESEND_API_KEY'], message: 'RESEND_API_KEY is required when EMAIL_PROVIDER=resend.' });
  }
}).parse(process.env);
