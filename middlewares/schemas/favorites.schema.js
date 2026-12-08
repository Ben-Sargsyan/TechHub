import Joi from 'joi';

export default {
    create: Joi.object({
        productId: Joi.number().required(),
    }),

    delete: Joi.object({
        productId: Joi.number().required(),
    }),
}