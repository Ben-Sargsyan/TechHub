import Joi from 'joi';

export default {
    create: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        price: Joi.number().required(),
        brand: Joi.string().required(),
        category: Joi.string().required(),
    }),

    update: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        price: Joi.number().required(),
        brand: Joi.string().required(),
        category: Joi.string().required(),
    }),

    delete: Joi.object({
        id: Joi.number().required(),
    }),
}