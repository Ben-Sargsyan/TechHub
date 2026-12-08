import HttpErrors from 'http-errors';
import Specifications from '../models/Specifications.js';
import Products from '../models/Products.js';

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

            res.status(200).json({
                message: 'Successfully',
                specifications,
            });

        } catch (e) {
            next(e);
        }
    },

    async getStorage(req, res, next) {
        try {
            const {storage} = req.body;

            const products = await Specifications.findAll({
                where: {
                    storage,
                },
            });

            res.status(200).json({
                products,
            });
        } catch (e) {
            next(e);
        }
    },

    async getRam(req, res, next) {
        try {
            const {ram} = req.body;

            const products = await Specifications.findAll({
                where: {
                    ram,
                },
            });

            res.status(200).json({
                products,
            });
        } catch (e) {
            next(e);
        }
    }
}