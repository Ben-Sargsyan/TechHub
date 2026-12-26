
import _ from 'lodash';
import createError from 'http-errors';

import type {
    Request,
    Response,
    NextFunction,
    RequestHandler
} from 'express';

import type { Schema } from 'joi';

const validator = (
    schema: Schema,
    path: 'body' | 'query' | 'params' = 'body'
): RequestHandler => {
    return (
        req: Request,
        _res: Response,
        next: NextFunction
    ): void => {
        try {
            const value = req[path] || {};

            const { error } = schema.validate(value, {
                abortEarly: false
            });

            if (error) {
                const errors: Record<string, string> = {};

                error.details.forEach((detail) => {
                    const errorMessage = detail.message
                        .replace(/".*"/, '')
                        .trim();

                    _.set(
                        errors,
                        detail.path.join('.'),
                        errorMessage
                    );
                });

                return next(
                    createError(422, 'Validation error', {
                        errors
                    })
                );
            }

            next();

        } catch (error: unknown) {
            console.error(error);
            next(error);
        }
    };
};

export default validator;
