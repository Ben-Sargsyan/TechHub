import HttpErrors from 'http-errors';
import ProductStores from '../models/ProductStores.js';
import Products from '../models/Products.js';
import Stores from '../models/Stores.js';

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

            res.status(200).json({
                productStores,
            });
        } catch (e) {
            next(e);
        }
    },

    async getByFilter(req, res, next) {
        try {
            const {storeId} = req.body;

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

            res.status(200).json({
                products,
            });
        } catch (e) {
            next(e);
        }
    }
}