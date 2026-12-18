import HttpErrors from 'http-errors';
import ProductImages from '../models/ProductImages.js';
import cacheServices from "../services/cacheServices.js";

export default {
    async create(req, res, next) {
        try {
            const {productId} = req.body;

            if (!productId) {
                throw new HttpErrors(404, {errors: {message: 'Product not found',},});
            }

            const images = req.files;

            if (!images || images.length === 0) {
                throw new HttpErrors(400, {errors: {message: 'Images not found',},});
            }

            for (const image of images) {
                await ProductImages.create({productId, image: image.filename,});
            }

            await cacheServices.deleteCacheByPattern('productImages:*');

            res.status(200).json({message: 'Images created successfully',});
        } catch (e) {
            next(e);
        }
    },

    async getAllImages(req, res, next) {
        try {
            const { id } = req.params;

            const cacheKey = `productImages:productId:${id}`;

            const cachedProductImages = await cacheServices.getCache(cacheKey);

            if (cachedProductImages) {
                console.log('Product Images cache hit');

                return res.status(200).json(cachedProductImages);
            }

            console.log('Product Images cache miss');

            if (!id) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Product not found',
                    },
                });
            }

            const images = await ProductImages.findAll({
                where: {
                    productId: id,
                },
            });

            const responseData = { images };

            await cacheServices.setCache(cacheKey, responseData, 86400);

            res.status(200).json(responseData);
        } catch (e) {
            next(e);
        }
    },

    async update(req, res, next) {
        try {
            const {id} = req.params;

            const image = await ProductImages.findByPk(id);

            if (!image) {
                throw new HttpErrors(404, {errors: {message: 'Image not found',},});
            }

            image.image = req.file.filename;

            await image.save();

            await cacheServices.deleteCacheByPattern('productImages:*');

            res.status(200).json({message: 'Image updated successfully', image,});
        } catch (e) {
            next(e);
        }
    },

    async delete(req, res, next) {
        try {
            const {id} = req.params;

            const image = await ProductImages.findByPk(id);

            if (!image) {
                throw new HttpErrors(404, {errors: {message: 'Image not found',},});
            }

            await image.destroy();

            await cacheServices.deleteCacheByPattern('productImages:*');

            res.status(200).json({message: 'Image deleted successfully',});
        } catch (e) {
            next(e);
        }
    },
};