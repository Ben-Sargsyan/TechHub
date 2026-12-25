import _ from 'lodash';
import createError from 'http-errors';
import type { Request, Response, NextFunction } from 'express';

type ValidationSchema = {
    validate: (
        value: unknown,
        options: { abortEarly: boolean }
    ) => {
        errors?: Array<{
            message: string;
            path: string;
        }>;
    };
};

const validator = (schema: ValidationSchema, path = 'body') =>
    (req: Request, res: Response, next: NextFunction): void => {
        try {
            const v = schema.validate(req[path as keyof Request] || {}, {
                abortEarly: false
            });

            if (v.errors) {
                const errors: Record<string, string> = {};

                v.errors.forEach((d) => {
                    const errorMessage = d.message.replace(/".*"/, '').trim();

                    _.set(errors, d.path, errorMessage);
                });

                throw createError(422, 'Validation error', {
                    errors
                });
            }

            next();

        } catch (e) {
            console.error(e);
            next(e);
        }
    };

export default validator;