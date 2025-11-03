import { db } from '@/db';
import { dbLogger, logPerformance } from './logger';
import { DatabaseError, handleDatabaseError } from './api-middleware';
import { sql } from 'drizzle-orm';

export interface DatabaseOptions {
  operation?: string;
  context?: Record<string, any>;
  retryAttempts?: number;
  timeout?: number;
}

// Database wrapper with error handling and logging
export class DatabaseWrapper {
  private static defaultOptions: DatabaseOptions = {
    retryAttempts: 3,
    timeout: 30000 // 30 seconds
  };

  static async execute<T>(
    operation: () => Promise<T>,
    options: DatabaseOptions = {}
  ): Promise<T> {
    const opts = { ...this.defaultOptions, ...options };
    const startTime = Date.now();
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= opts.retryAttempts!; attempt++) {
      try {
        dbLogger.debug('Database operation started', {
          operation: opts.operation || 'unknown',
          attempt,
          context: opts.context
        });

        const result = await Promise.race([
          operation(),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Database operation timeout')), opts.timeout)
          )
        ]);

        const duration = Date.now() - startTime;
        logPerformance(`db_${opts.operation || 'query'}`, duration, {
          attempt,
          context: opts.context
        });

        dbLogger.debug('Database operation completed', {
          operation: opts.operation || 'unknown',
          duration,
          attempt,
          context: opts.context
        });

        return result;

      } catch (error) {
        lastError = error as Error;

        dbLogger.warn('Database operation failed', {
          operation: opts.operation || 'unknown',
          attempt,
          error: lastError.message,
          context: opts.context
        }, lastError);

        // Don't retry on certain error types
        if (this.shouldNotRetry(lastError)) {
          break;
        }

        // Wait before retry (exponential backoff)
        if (attempt < opts.retryAttempts!) {
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    // All attempts failed
    dbLogger.error('Database operation failed after all retries', {
      operation: opts.operation || 'unknown',
      totalAttempts: opts.retryAttempts,
      finalError: lastError?.message,
      context: opts.context
    }, lastError!);

    throw handleDatabaseError(lastError, opts.operation);
  }

  private static shouldNotRetry(error: Error): boolean {
    const errorMessage = error.message.toLowerCase();

    // Don't retry on validation errors, permission errors, or data integrity issues
    const noRetryPatterns = [
      'unique constraint',
      'foreign key constraint',
      'not null constraint',
      'check constraint',
      'permission denied',
      'authentication failed',
      'invalid input syntax'
    ];

    return noRetryPatterns.some(pattern => errorMessage.includes(pattern));
  }

  // Convenience methods for common operations
  static async transaction<T>(
    callback: (tx: any) => Promise<T>,
    options: DatabaseOptions = {}
  ): Promise<T> {
    return this.execute(
      async () => {
        return db.transaction(callback);
      },
      { ...options, operation: 'transaction' }
    );
  }

  static async query<T>(
    query: any,
    options: DatabaseOptions = {}
  ): Promise<T> {
    return this.execute(
      async () => {
        return query;
      },
      { ...options, operation: 'query' }
    );
  }

  static async insert<T>(
    table: any,
    data: any,
    options: DatabaseOptions = {}
  ): Promise<T> {
    return this.execute(
      async () => {
        return db.insert(table).values(data).returning();
      },
      { ...options, operation: 'insert', context: { table: table.tableName } }
    );
  }

  static async update<T>(
    table: any,
    data: any,
    where: any,
    options: DatabaseOptions = {}
  ): Promise<T> {
    return this.execute(
      async () => {
        return db.update(table).set(data).where(where).returning();
      },
      { ...options, operation: 'update', context: { table: table.tableName } }
    );
  }

  static async delete<T>(
    table: any,
    where: any,
    options: DatabaseOptions = {}
  ): Promise<T> {
    return this.execute(
      async () => {
        return db.delete(table).where(where).returning();
      },
      { ...options, operation: 'delete', context: { table: table.tableName } }
    );
  }

  static async select<T>(
    query: any,
    options: DatabaseOptions = {}
  ): Promise<T> {
    return this.execute(
      async () => {
        return query;
      },
      { ...options, operation: 'select' }
    );
  }

  // Health check method
  static async healthCheck(): Promise<{ status: string; latency: number }> {
    const startTime = Date.now();
    try {
      await this.execute(
        async () => {
          return db.select({ count: sql`1` }).limit(1);
        },
        {
          operation: 'health_check',
          retryAttempts: 1,
          timeout: 5000
        }
      );

      return {
        status: 'healthy',
        latency: Date.now() - startTime
      };
    } catch (error) {
      dbLogger.error('Database health check failed', {
        latency: Date.now() - startTime
      }, error as Error);

      return {
        status: 'unhealthy',
        latency: Date.now() - startTime
      };
    }
  }
}

// Export a singleton instance for ease of use
export const dbWrapper = DatabaseWrapper;

// Export common database operations with error handling
export const dbOperations = {
  insert: <T>(table: any, data: any, options?: DatabaseOptions) =>
    DatabaseWrapper.insert<T>(table, data, options),

  update: <T>(table: any, data: any, where: any, options?: DatabaseOptions) =>
    DatabaseWrapper.update<T>(table, data, where, options),

  delete: <T>(table: any, where: any, options?: DatabaseOptions) =>
    DatabaseWrapper.delete<T>(table, where, options),

  select: <T>(query: any, options?: DatabaseOptions) =>
    DatabaseWrapper.select<T>(query, options),

  transaction: <T>(callback: (tx: any) => Promise<T>, options?: DatabaseOptions) =>
    DatabaseWrapper.transaction<T>(callback, options),

  healthCheck: () => DatabaseWrapper.healthCheck()
};