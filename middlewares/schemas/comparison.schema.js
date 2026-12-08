import Joi from 'joi';

export default {
    create: Joi.object({
        productId: Joi.number().required(),
    }),

    delete: Joi.object({
        id: Joi.number().required(),
    }),
}