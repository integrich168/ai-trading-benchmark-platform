import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { apiLogger, logRequest } from './logger';

export interface ApiContext {
  requestId: string;
  startTime: number;
  userId?: string;
}

// Generate a simple UUID since uuid might not be available
function generateRequestId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// API error class for structured error handling
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: Record<string, any>;

  constructor(message: string, statusCode: number = 500, code: string = 'INTERNAL_ERROR', details?: Record<string, any>) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;

    // Maintains proper stack trace for where our error was thrown
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ApiError);
    }
  }
}

// Common API error types
export class ValidationError extends ApiError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string = 'Insufficient permissions') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends ApiError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 409, 'CONFLICT', details);
  }
}

export class DatabaseError extends ApiError {
  constructor(message: string = 'Database operation failed', details?: Record<string, any>) {
    super(message, 500, 'DATABASE_ERROR', details);
  }
}

// Error response formatter
export function formatErrorResponse(error: ApiError, requestId?: string): NextResponse {
  const response = {
    success: false,
    error: {
      code: error.code,
      message: error.message,
      ...(error.details && { details: error.details }),
      ...(requestId && { requestId })
    }
  };

  apiLogger.error('API error response', {
    statusCode: error.statusCode,
    code: error.code,
    message: error.message,
    requestId,
    details: error.details
  }, error);

  return NextResponse.json(response, {
    status: error.statusCode,
    headers: {
      'Content-Type': 'application/json',
      ...(requestId && { 'X-Request-ID': requestId })
    }
  });
}

// Request logging middleware
export function logRequestMiddleware(request: NextRequest, context: ApiContext): void {
  logRequest(
    request.method,
    request.url,
    context.requestId,
    context.userId
  );
}

// Response logging middleware
export function logResponseMiddleware(
  request: NextRequest,
  response: NextResponse,
  context: ApiContext
): void {
  const duration = Date.now() - context.startTime;

  apiLogger.info('API response', {
    method: request.method,
    url: request.url,
    statusCode: response.status,
    duration,
    requestId: context.requestId,
    userId: context.userId
  });
}

// Generic API route wrapper with error handling
export function withApiHandler(
  handler: (request: NextRequest, context: ApiContext) => Promise<NextResponse>,
  options: {
    requireAuth?: boolean;
    rateLimit?: boolean;
  } = {}
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const context: ApiContext = {
      requestId: generateRequestId(),
      startTime: Date.now()
    };

    try {
      // Log incoming request
      logRequestMiddleware(request, context);

      // TODO: Add authentication check if requireAuth is true
      // TODO: Add rate limiting if rateLimit is true

      // Execute the handler
      const response = await handler(request, context);

      // Log response
      logResponseMiddleware(request, response, context);

      // Add request ID to response headers
      if (!response.headers.has('X-Request-ID')) {
        response.headers.set('X-Request-ID', context.requestId);
      }

      return response;

    } catch (error) {
      // Handle different error types
      if (error instanceof ApiError) {
        return formatErrorResponse(error, context.requestId);
      }

      // Handle unexpected errors
      apiLogger.error('Unexpected API error', {
        requestId: context.requestId,
        url: request.url,
        method: request.method
      }, error as Error);

      return formatErrorResponse(
        new ApiError('Internal server error', 500, 'INTERNAL_ERROR'),
        context.requestId
      );
    }
  };
}

// Database error handler
export function handleDatabaseError(error: any, context?: string): never {
  apiLogger.error('Database operation failed', {
    context,
    errorCode: error.code,
    detail: error.detail,
    hint: error.hint
  }, error);

  // Handle common PostgreSQL errors
  switch (error.code) {
    case '23505': // Unique constraint violation
      throw new ConflictError('Resource already exists', {
        field: error.detail?.match(/Key \((.*?)\)/)?.[1]
      });

    case '23503': // Foreign key constraint violation
      throw new ValidationError('Referenced resource does not exist', {
        constraint: error.constraint
      });

    case '23502': // Not null constraint violation
      throw new ValidationError('Required field is missing', {
        column: error.column
      });

    case '23514': // Check constraint violation
      throw new ValidationError('Invalid data provided', {
        constraint: error.constraint
      });

    default:
      throw new DatabaseError('Database operation failed', {
        originalError: error.message
      });
  }
}

// Validation helper
export function validateRequired(data: any, fields: string[]): void {
  const missing = fields.filter(field => !data[field]);
  if (missing.length > 0) {
    throw new ValidationError(`Missing required fields: ${missing.join(', ')}`, {
      missingFields: missing
    });
  }
}

// Success response helper
export function successResponse<T>(data: T, meta?: Record<string, any>): NextResponse {
  return NextResponse.json({
    success: true,
    data,
    ...(meta && { meta })
  });
}