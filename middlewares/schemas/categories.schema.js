import Joi from 'joi';

export default {
    create: Joi.object({
        name: Joi.string().required(),
    }),

    update: Joi.object({
        name: Joi.string().required(),
    }),

    delete: Joi.object({
        id: Joi.number().required(),
    }),
}