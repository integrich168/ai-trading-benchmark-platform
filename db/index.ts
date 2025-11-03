import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './schema/auth';
import * as tradingSchema from './schema/trading';
import { env } from '@/lib/env-validation';

export const db = drizzle(env.DATABASE_URL, {
  schema: {
    ...authSchema,
    ...tradingSchema
  }
});

// Export schemas for easy access
export { authSchema, tradingSchema };
export * from './schema/auth';
export * from './schema/trading';