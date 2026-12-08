import HttpErrors from "http-errors";
import OrderItems from '../models/OrderItems.js';
import Orders from '../models/Orders.js';
import Carts from '../models/Carts.js';
import CartItems from '../models/CartItems.js';
import Users from '../models/Users.js';

export default {

    async createOrderItem(req, res, next) {
        try {
            const userId = req.session.user.id;
            const {orderId} = req.body;

            const order = await Orders.findOne({
                where: {
                    id: orderId,
                },
            });

            if (!order) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Order not found',
                    },
                });
            }

            const user = await Users.findOne({
                where: {
                    id: userId,
                },
            });

            if (!user) {
                throw new HttpErrors(401, {
                    errors: {
                        message: 'User not authorized',
                    },
                });
            }

            const cart = await Carts.findOne({
                where: {
                    userId: userId,
                },
            });

            if (!cart) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Cart not found',
                    },
                });
            }

            const cartItems = await CartItems.findAll({
                where: {
                    cardId: cart.id,
                }
            });

            const ordersItems = cartItems.map(item => ({
                orderId: order.id,
                productId: item.productId,
                count: item.count,
            }));

            const orderItems = await OrderItems.bulkCreate(ordersItems);

            res.status(200).json({
                message: 'Order created',
                orderItems,
            });
        } catch (e) {
            console.error(e);
            next(e);
        }
    },

    async getAllOrderItem(req, res, next) {
        try {
            const {orderId} = req.body;

            const order = await Orders.findOne({
                where: {
                    id: orderId,
                },
            });

            if (!order) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Order not found',
                    },
                });
            }

            const orderItems = await OrderItems.findAll({
                where: {
                    orderId: orderId,
                },
            });

            res.status(200).json({
                orderItems,
            })
        } catch (e) {
            next(e);
        }
    }
}