export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: Record<string, any>;
  error?: Error;
  requestId?: string;
  userId?: string;
  component?: string;
  action?: string;
}

class Logger {
  private context: Record<string, any>;
  private minLevel: LogLevel;

  constructor(context: Record<string, any> = {}, minLevel: LogLevel = LogLevel.INFO) {
    this.context = context;
    this.minLevel = minLevel;
  }

  private shouldLog(level: LogLevel): boolean {
    return level <= this.minLevel;
  }

  private formatMessage(entry: LogEntry): string {
    const levelName = LogLevel[entry.level];
    const timestamp = entry.timestamp;
    const contextStr = entry.context ? ` ${JSON.stringify(entry.context)}` : '';
    const errorStr = entry.error ? ` ${entry.error.stack || entry.error.message}` : '';

    return `[${timestamp}] ${levelName}: ${entry.message}${contextStr}${errorStr}`;
  }

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    if (!this.shouldLog(level)) return;

    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context: { ...this.context, ...context },
      error
    };

    const formattedMessage = this.formatMessage(logEntry);

    switch (level) {
      case LogLevel.ERROR:
        console.error(formattedMessage);
        break;
      case LogLevel.WARN:
        console.warn(formattedMessage);
        break;
      case LogLevel.INFO:
        console.log(formattedMessage);
        break;
      case LogLevel.DEBUG:
        console.debug(formattedMessage);
        break;
    }
  }

  error(message: string, context?: Record<string, any>, error?: Error): void {
    this.log(LogLevel.ERROR, message, context, error);
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context);
  }

  info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context);
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  child(context: Record<string, any>): Logger {
    return new Logger({ ...this.context, ...context }, this.minLevel);
  }

  setMinLevel(level: LogLevel): void {
    this.minLevel = level;
  }
}

// Default logger instance
export const logger = new Logger(
  {
    service: 'ai-trading-platform',
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  },
  process.env.NODE_ENV === 'production' ? LogLevel.INFO : LogLevel.DEBUG
);

// Utility functions for specific contexts
export const createLogger = (context: Record<string, any>): Logger => {
  return logger.child(context);
};

export const authLogger = createLogger({ component: 'auth' });
export const dbLogger = createLogger({ component: 'database' });
export const apiLogger = createLogger({ component: 'api' });
export const tradingLogger = createLogger({ component: 'trading' });

// Request logging utility
export const logRequest = (method: string, url: string, requestId?: string, userId?: string): void => {
  apiLogger.info('Incoming request', {
    method,
    url,
    requestId,
    userId,
    timestamp: new Date().toISOString()
  });
};

// Error logging utility
export const logError = (error: Error, context?: Record<string, any>): void => {
  logger.error('Application error', context, error);
};

// Performance logging utility
export const logPerformance = (operation: string, duration: number, context?: Record<string, any>): void => {
  logger.info('Performance metric', {
    operation,
    duration,
    ...context
  });
};