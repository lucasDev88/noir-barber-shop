import type { RequestHandler } from 'express';

/**
 * Wrapper for async route handlers to properly catch errors
 * and pass them to Express error handling middleware.
 */
export const asyncHandler = (fn: RequestHandler): RequestHandler => {
  return (req, res, next): void => {
    try {
      // Call the handler and capture the return value
      // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression
      const result = fn(req, res, next) as void | Promise<void>;
      if (result instanceof Promise) {
        result.catch(next);
      }
    } catch (error) {
      next(error);
    }
  };
};