import HttpErrors from 'http-errors';
import Carts from '../models/carts.js';
import Users from '../models/users.js';

export default {
    async create(req, res, next) {
        try {
            const userId = req.session.user.id;

            const user = await Users.findByPk(userId);

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'User not found',
                    },
                });
            }

            const existingCart = await Carts.findOne({
                where: {
                    userId: userId,
                },
            });

            if (existingCart) {
                return res.status(200).json({
                    cart: existingCart,
                });
            }

            const cart = await Carts.create({
                userId: userId,
            });

            req.session.cartId = cart.id;

            res.status(201).json({
                cart,
            });

        } catch (e) {
            next(e);
        }
    },

    async getById(req, res, next) {
        try {
            const userId = req.session.user.id;

            const user = await Users.findByPk(userId);

            if (!user) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'User not found',
                    },
                });
            }

            const cart = await Carts.findOne({
                where: {
                    userId: userId,
                },
            });

            res.status(200).json({cart});
        } catch (e) {
            next(e);
        }
    }
}