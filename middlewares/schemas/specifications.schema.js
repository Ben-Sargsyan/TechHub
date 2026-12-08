import Joi from 'joi';

export default {
    create: Joi.object({
        productId: Joi.number().required(),
        display: Joi.string().required(),
        processor: Joi.string().required(),
        ram: Joi.string().required(),
        storage: Joi.string().required(),
        camera: Joi.string().required(),
        battery: Joi.string().required(),
        weight: Joi.string().required(),
        os: Joi.string().required(),
        color: Joi.string().required(),
    }),
}