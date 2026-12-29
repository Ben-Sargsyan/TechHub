import HttpErrors from 'http-errors';
import Carts from '../models/Carts.js';
import CartItems from '../models/CartItems.js';
import Products from '../models/Products.js';
import ProductStores from '../models/ProductStores.js';

export default {
    async create(req, res, next) {
        try {
            const {productId} = req.body;
            const userId = req.session.user.id;

            if (!userId) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'User not authorized',
                    },
                });
            }

            const product = await Products.findOne({
                where: {
                    id: productId,
                },
            });

            if (!product) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Product not found',
                    },
                });
            }

            let cart = await Carts.findOne({
                where: {
                    userId: userId,
                },
            });

            if (!cart) {
                cart = await Carts.create({
                    userId: userId,
                });
            }

            req.session.cartId = cart.id;

            const cartItems = await CartItems.create({
                cartId: cart.id,
                productId: productId,
            });

            res.status(200).json({
                message: 'Successfully created',
                cartItems,
                cart,
                product,
            });
        } catch (e) {
            next(e);
        }
    },async getAll(req, res, next) {
        try {
            const userId = req.session.user.id;

            const cart = await Carts.findOne({
                where: {
                    userId: userId,
                },
            });

            if (!cart) {
                return res.status(200).json({
                    cartItems: [],
                });
            }

            const cartItems = await CartItems.findAll({
                where: {
                    cartId: cart.id,
                },
            });

            const items = [];

            for (const cartItem of cartItems) {

                const product = await Products.findByPk(cartItem.productId);

                if (!product) {
                    continue;
                }

                const productStore = await ProductStores.findOne({
                    where: {
                        productId: cartItem.productId,
                    },
                });

                items.push({
                    id: cartItem.id,
                    productId: product.id,
                    count: cartItem.count,

                    product: product,

                    storeId: productStore ? productStore.storeId : null,
                    stock: productStore ? productStore.stock : 0,
                });
            }

            res.status(200).json({
                cartItems: items,
            });

        } catch (e) {
            console.log(e);
            next(e);
        }
    },

    async delete(req, res, next) {
        try {
            const { productId } = req.params;

            const cartItem = await CartItems.findOne({
                where: {
                    productId: productId,
                }
            });

            if (!cartItem) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'CartItem not found',
                    },
                });
            }

            await cartItem.destroy();

            res.status(200).json({
                message: 'Cart item deleted successfully',
            });

        } catch (e) {
            next(e);
        }
    },

    async check(req, res, next) {
        try {
            const {productId} = req.params;
            const userId = req.session.user.id;

            const cart = await Carts.findOne({
                where: {
                    userId: userId
                }
            });

            if (!cart) {
                return res.json({
                    added: false
                });
            }

            const cartItem = await CartItems.findOne({
                where: {
                    cartId: cart.id,
                    productId: productId
                }
            });

            res.json({
                added: !!cartItem
            });

        } catch (e) {
            next(e);
        }
    },

    async countPlusAndMinus(req, res, next) {
        try {
            const { id, count } = req.body;

            const cartItem = await CartItems.findByPk(id);

            if (!cartItem) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'CartItem not found',
                    },
                });
            }

            await cartItem.update({
                count: count,
            });

            res.status(200).json({
                quantity: cartItem.count,
            });

        } catch (e) {
            next(e);
        }
    },


    async allItemsDelete(req, res, next) {
        try {
            const { cartId } = req.body;
            const userId = req.session.user.id;

            const cart = await Carts.findOne({
                where: {
                    id: cartId,
                    userId
                }
            });

            if (!cart) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Cart not found'
                    }
                });
            }

            const deletedCount = await CartItems.destroy({
                where: {
                    cartId: cart.id
                }
            });

            return res.status(200).json({
                message: 'Cart cleared successfully',
                deletedCount
            });

        } catch (e) {
            next(e);
        }
    }

}