import Joi from 'joi';

export default {
    create: Joi.object({
        cardholderNumber: Joi.string().required(),
        cardholderName: Joi.string().required(),
        expiryDate: Joi.string().required(),
        cvv: Joi.string().required(),
    }),

    delete: Joi.object({
        id: Joi.number().required(),
    }),
}