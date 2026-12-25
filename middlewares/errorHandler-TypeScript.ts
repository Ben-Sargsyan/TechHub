import createError from 'http-errors';
import type { Request, Response, NextFunction } from 'express';

export default {
    notFound(req: Request, res: Response, next: NextFunction): void {
        next(createError(404, 'Not Found'));
    },

    errors(err: createError.HttpError, req: Request, res: Response, next: NextFunction): void {
        res.status(err.status || 500).json({
            message: err.message,
            errors: err.errors ? err.errors : {}
        });
    }
};