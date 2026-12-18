import HttpErrors from 'http-errors';
import ProductStores from '../models/ProductStores.js';
import Products from '../models/Products.js';
import Stores from '../models/Stores.js';
import cacheServices from '../services/cacheServices.js';

export default {
    async create(req, res, next) {
        try {
            const {productId, storeId, stock, url, productPrice} = req.body;

            const product = await Products.findByPk(productId);

            if (!product) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Product not found'
                    },
                });
            }

            const store = await Stores.findByPk(storeId);

            if (!store) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Store not found',
                    },
                });
            }

            if (!stock || !url || !productPrice) {
                throw new HttpErrors(422, {
                    errors: {
                        message: 'Parameters is required',
                    },
                });
            }

            const productStore = await ProductStores.create({
                productId,
                storeId,
                stock,
                url,
                productPrice,
            });

            await cacheServices.deleteCacheByPattern('productStores:*');

            res.status(200).json({
                message: 'The product is successfully linked to the store',
                productStore,
            });
        } catch (e) {
            next(e);
        }
    },

    async get(req, res, next) {
        try {
            const {productId} = req.params;

            const cacheKey = `productStores:productId:${productId}`;

            const cachedProductStores = await cacheServices.getCache(cacheKey);

            if (cachedProductStores) {
                console.log('Product Stores cache hit');

                return res.status(200).json(cachedProductStores);
            }

            console.log('Product Stores cache miss');

            const product = await Products.findByPk(productId);

            if (!product) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Product not found',
                    },
                });
            }

            const productStores = await ProductStores.findAll({
                where: {
                    productId,
                },
            });

            const responseData = { productStores };

            await cacheServices.setCache(cacheKey, responseData, 300);

            res.status(200).json(responseData);
        } catch (e) {
            next(e);
        }
    },

    async getByFilter(req, res, next) {
        try {
            const {storeId} = req.body;

            const cacheKey = `productStores:storeId:${storeId}`;

            const cachedProductStores = await cacheServices.getCache(cacheKey);

            if (cachedProductStores) {
                console.log('Product Stores cache hit');

                return res.status(200).json(cachedProductStores);
            }

            console.log('Product Stores cache miss');

            const store = await Stores.findByPk(storeId);

            if (!store) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Store not found',
                    },
                });
            }

            const products = await ProductStores.findAll({
                where: {
                    storeId,
                }
            });

            const responseData = { products };

            await cacheServices.setCache(cacheKey, responseData, 300);

            res.status(200).json(responseData);
        } catch (e) {
            next(e);
        }
    }
}