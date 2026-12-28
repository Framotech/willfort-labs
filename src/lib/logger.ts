export type LogLevel = 'info' | 'warn' | 'error';

export interface LogContext {
  route?: string;
  action?: string;
  userId?: string;
  resourceId?: string;
  [key: string]: unknown;
}

function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    const serialized: Record<string, unknown> = {
      name: error.name,
      message: error.message,
    };
    const errorWithCode = error as Error & { code?: string | number };
    if (errorWithCode.code !== undefined) {
      serialized.code = errorWithCode.code;
    }
    return serialized;
  }

  if (typeof error === 'string') {
    return { message: error };
  }

  return { message: 'Unknown error' };
}

function emit(level: LogLevel, message: string, context?: LogContext, error?: unknown) {
  const entry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level,
    service: 'willfort-labs',
    message,
  };

  if (context && Object.keys(context).length > 0) {
    entry.context = context;
  }

  if (error !== undefined) {
    entry.error = serializeError(error);
  }

  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export const logger = {
  info(message: string, context?: LogContext) {
    emit('info', message, context);
  },
  warn(message: string, context?: LogContext, error?: unknown) {
    emit('warn', message, context, error);
  },
  error(message: string, error?: unknown, context?: LogContext) {
    emit('error', message, context, error);
  },
};
