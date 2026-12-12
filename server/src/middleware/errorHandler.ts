import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { OrderStateTransitionError } from '../utils/orderStateMachine.js';

export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler: ErrorRequestHandler = (
  err: Error | AppError | ZodError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void => {
  const timestamp = new Date().toISOString();

  // Handle Zod Validation Errors
  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));

    res.status(400).json({
      success: false,
      message: 'Validation failed on input data',
      errors: formattedErrors,
      timestamp,
    });
    return;
  }

  // Handle Order State Machine Violations
  if (err instanceof OrderStateTransitionError) {
    res.status(422).json({
      success: false,
      message: err.message,
      timestamp,
    });
    return;
  }

  // Handle Known Application Operational Errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      timestamp,
    });
    return;
  }

  // Handle Unhandled System / Database Errors
  console.error('Unhandled Error:', err);
  const isDev = process.env.NODE_ENV === 'development';

  res.status(500).json({
    success: false,
    message: isDev ? err.message : 'Internal server error occurred',
    stack: isDev ? err.stack : undefined,
    timestamp,
  });
};
