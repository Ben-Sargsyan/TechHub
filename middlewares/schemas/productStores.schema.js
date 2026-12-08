import Joi from 'joi';

export default {
    create: Joi.object({
        productId: Joi.number().required(),
        storeId: Joi.number().required(),
        stock: Joi.number().required(),
        url: Joi.string().required(),
        productPrice: Joi.number().required(),
    }),
}