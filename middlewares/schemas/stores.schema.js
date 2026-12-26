import Joi from 'joi';

export default {
    create: Joi.object({
        name: Joi.string().required(),
        website: Joi.string().required(),
        address: Joi.string().required(),
        phone: Joi.string().required(),
    }),

    update: Joi.object({
        name: Joi.string().required(),
        website: Joi.string().required(),
        address: Joi.string().required(),
        phone: Joi.string().required(),
    }),

    delete: Joi.object({
        id: Joi.number().required(),
    }),
}