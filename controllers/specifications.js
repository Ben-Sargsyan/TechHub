import HttpErrors from 'http-errors';
import Specifications from '../models/Specifications.js';
import Products from '../models/Products.js';
import cacheServices from '../services/cacheServices.js';

export default {
    async create(req, res, next) {
        try {
            const {productId, display, processor, ram, storage, camera, battery, weight, os, color} = req.body;

            const product = await Products.findByPk(productId);

            if (!product) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Product not found',
                    },
                });
            }

            const specification = await Specifications.create({
                productId: product.id,
                display,
                processor,
                ram,
                storage,
                camera,
                battery,
                weight,
                os,
                color,
            });

            await cacheServices.deleteCacheByPattern('specifications:*');

            res.status(200).json({
                message: 'Successfully created specification',
                specification,
            });
        } catch (e) {
            next(e);
        }
    },

    async getSpecifications(req, res, next) {
        try {
            const {id: productId} = req.params;

            const cacheKey = `specifications:productId:${productId}`;

            const cachedSpecifications = await cacheServices.getCache(cacheKey);

            if (cachedSpecifications) {
                console.log('Specifications cache hit');

                return res.status(200).json(cachedSpecifications);
            }

            console.log('Specifications cache miss');

            const product = await Products.findByPk(productId);

            if (!product) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Product not found',
                    }
                });
            }

            const specifications = await Specifications.findOne({
                where: {
                    productId: product.id,
                }
            });

            const responseData = { specifications };

            await cacheServices.setCache(cacheKey, responseData, 86400);

            res.status(200).json({
                message: 'Successfully',
                responseData,
            });
        } catch (e) {
            next(e);
        }
    },

    async getStorage(req, res, next) {
        try {
            const {storage} = req.body;

            const cacheKey = `specifications:storage:${storage}`;

            const cachedSpecifications = await cacheServices.getCache(cacheKey);

            if (cachedSpecifications) {
                console.log('Specifications cache hit');

                return res.status(200).json(cachedSpecifications);
            }

            console.log('Specifications cache miss');

            const products = await Specifications.findAll({
                where: {
                    storage,
                },
            });

            const responseData = { products };

            await cacheServices.setCache(cacheKey, responseData, 86400);

            res.status(200).json(responseData);
        } catch (e) {
            next(e);
        }
    },

    async getRam(req, res, next) {
        try {
            const {ram} = req.body;

            const cacheKey = `specifications:ram:${ram}`;

            const cachedSpecifications = await cacheServices.getCache(cacheKey);

            if (cachedSpecifications) {
                console.log('Specifications cache hit');

                return res.status(200).json(cachedSpecifications);
            }

            console.log('Specifications cache miss');

            const products = await Specifications.findAll({
                where: {
                    ram,
                },
            });

            const responseData = { products };

            await cacheServices.setCache(cacheKey, responseData, 86400);

            res.status(200).json(responseData);
        } catch (e) {
            next(e);
        }
    }
}