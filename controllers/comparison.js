import HttpErrors from 'http-errors';
import Comparison from '../models/Comparison.js';
import Products from '../models/Products.js';
import Specifications from '../models/Specifications.js';

export default {
    async create(req, res, next) {
        try {
            const {productId} = req.body;
            const userId = req.session.user.id;

            const product = await Products.findByPk(productId);

            if (!product) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Product not found',
                    },
                });
            }

            const existingComparison = await Comparison.findOne({
                where: {
                    productId,
                    userId,
                },
            });

            if (existingComparison) {
                return res.status(200).json({
                    message: 'Product is already in comparison',
                    comparison: existingComparison,
                });
            }

            const comparison = await Comparison.create({
                productId,
                userId,
            });

            res.status(200).json({
                message: 'Comparison created successfully',
                comparison,
            });

        } catch (e) {
            next(e);
        }
    },

    async getAll(req, res, next) {
        try {
            const userId = req.session.user.id;

            const comparison = await Comparison.findAll({
                where: {
                    userId: userId
                }
            });

            const comparisonWithProducts = await Promise.all(
                comparison.map(async (item) => {

                    const product = await Products.findOne({
                        where: {
                            id: item.productId
                        }
                    });

                    const specifications = await Specifications.findOne({
                        where: {
                            productId: item.productId
                        }
                    });

                    return {
                        id: item.id,
                        userId: item.userId,
                        productId: item.productId,
                        product: product,
                        specifications: specifications
                    };
                })
            );

            res.json({
                comparison: comparisonWithProducts
            });

        } catch (e) {
            next(e);
        }
    },

    async delete(req, res, next) {
        try {
            const {id} = req.params;

            const comparison = await Comparison.findByPk(id);

            if (!comparison) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Comparison not found',
                    },
                });
            }

            await comparison.destroy();

            res.status(200).json({
                message: 'Comparison deleted',
            });
        } catch (e) {
            next(e);
        }
    },

    async deleteAll(req, res, next) {
        try {
            const userId = req.session.user.id;

            await Comparison.destroy({
                where: {
                    userId: userId
                },
            });

            res.status(200).json({
                message: ' All Comparison deleted',
            });
        } catch (e) {
            next(e);
        }
    }
}