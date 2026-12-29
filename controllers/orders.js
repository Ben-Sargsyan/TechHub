import createHttpError from 'http-errors';
import { Op } from 'sequelize';

import db from '../clients/db.sequelize.js';
import Orders from '../models/Orders.js';
import OrderItems from '../models/OrderItems.js';
import Users from '../models/Users.js';
import Carts from '../models/Carts.js';
import CartItems from '../models/CartItems.js';
import Products from '../models/Products.js';
import Payments from '../models/Payments.js';
import paynet from '../services/paynet.js';

export default {


    async createOrder(req, res, next) {
        const transaction = await db.transaction();

        try {
            const userId = Number(req.session?.user?.id);

            if (!Number.isInteger(userId) || userId <= 0) {
                await transaction.rollback();

                return res.status(401).json({
                    message: 'User not authorized'
                });
            }

            const {
                fullName,
                phone,
                email,
                address,
                city,
                postalCode
            } = req.body;

            if (
                !fullName ||
                !phone ||
                !email ||
                !address ||
                !city ||
                !postalCode
            ) {
                throw createHttpError(400, 'Required parameters are missing');
            }

            const user = await Users.findByPk(userId, { transaction });

            if (!user) {
                throw createHttpError(404, 'User not found');
            }

            const cart = await Carts.findOne({
                where: { userId },
                transaction
            });

            if (!cart) {
                throw createHttpError(404, 'Cart not found');
            }

            const cartItems = await CartItems.findAll({
                where: { cartId: cart.id },
                transaction
            });

            if (!cartItems.length) {
                throw createHttpError(400, 'Cart is empty');
            }

            const productIds = cartItems.map(item => item.productId);

            const products = await Products.findAll({
                where: {
                    id: {
                        [Op.in]: productIds
                    }
                },
                transaction
            });

            if (products.length !== cartItems.length) {
                throw createHttpError(400, 'Some products are unavailable');
            }

            const productsMap = new Map(
                products.map(product => [String(product.id), product])
            );

            let totalCents = 0;

            const orderItemsData = cartItems.map(item => {
                const product = productsMap.get(String(item.productId));

                const count = Number(item.count);

                if (!product) {
                    throw createHttpError(400, 'Product not found');
                }

                if (!Number.isInteger(count) || count <= 0) {
                    throw createHttpError(400, 'Invalid product quantity');
                }

                const priceCents = Math.round(Number(product.price) * 100);

                if (!Number.isSafeInteger(priceCents) || priceCents < 0) {
                    throw createHttpError(400, 'Invalid product price');
                }

                totalCents += priceCents * count;

                return {
                    productId: product.id,
                    count: String(count),
                    productTitle: product.title,
                    price: priceCents
                };
            });

            if (!Number.isSafeInteger(totalCents)) {
                throw createHttpError(400, 'Order total is invalid');
            }

            const discountCents = 5000000;

            const finalTotalCents = Math.max(
                0,
                totalCents - discountCents
            );

            const totalPrice = (finalTotalCents / 100).toFixed(2);

            console.log({
                originalTotal: (totalCents / 100).toFixed(2),
                discount: (discountCents / 100).toFixed(2),
                finalTotal: totalPrice
            });

            const order = await Orders.create({
                userId,
                totalPrice,
                fullName,
                phone,
                email,
                address,
                city,
                postalCode,
                status: 'pending'
            }, { transaction });

            const ordersItems = orderItemsData.map(item => ({
                orderId: order.id,
                ...item
            }));

            await OrderItems.bulkCreate(ordersItems, { transaction });

            await transaction.commit();

            return res.status(201).json({
                message: 'Order created successfully',
                order
            });

        } catch (e) {
            if (!transaction.finished) {
                await transaction.rollback();
            }

            next(e);
        }
    },

    async verifyPayment(req, res, next) {
        try {
            const userId = Number(req.session?.user?.id);
            const orderId = Number(req.params.orderId);

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(401).json({
                    message: 'User not authorized'
                });
            }

            if (!Number.isSafeInteger(orderId) || orderId <= 0) {
                throw createHttpError(400, 'Invalid order ID');
            }

            const order = await Orders.findOne({
                where: {
                    id: orderId,
                    userId
                }
            });

            if (!order) {
                throw createHttpError(404, 'Order not found');
            }

            const payment = await Payments.findOne({
                where: {
                    orderId: order.id,
                    provider: 'paynet'
                },
                order: [['createdAt', 'DESC']]
            });

            if (!payment) {
                throw createHttpError(404, 'Payment not found');
            }

            if (payment.status === 'completed') {
                res.set('Cache-Control', 'no-store');

                return res.status(200).json({
                    status: payment.status,
                    paid: true
                });
            }

            const result = await paynet.getPaymentStatus(String(order.id));

            const paynetStatus =
                result.status ||
                result.payment?.status ||
                result.transaction?.status;

            const allowedStatuses = [
                'pending',
                'completed',
                'failed',
                'expired'
            ];

            if (allowedStatuses.includes(paynetStatus)) {
                await payment.update({
                    status: paynetStatus
                });
            }

            res.set('Cache-Control', 'no-store');

            return res.status(200).json({
                status: payment.status,
                paid: payment.status === 'completed'
            });

        } catch (error) {
            next(error);
        }
    },

    async createPayment(req, res, next) {
        try {
            const userId = Number(req.session?.user?.id);
            const orderId = Number(req.params.orderId);

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(401).json({
                    message: 'User not authorized',
                });
            }

            if (!Number.isSafeInteger(orderId) || orderId <= 0) {
                throw createHttpError(400, 'Invalid order ID');
            }

            const order = await Orders.findOne({
                where: {
                    id: orderId,
                    userId,
                },
            });

            if (!order) {
                throw createHttpError(404, 'Order not found');
            }

            const completedPayment = await Payments.findOne({
                where: {
                    orderId: order.id,
                    status: 'completed',
                },
            });

            if (completedPayment) {
                throw createHttpError(400, 'Order is already paid');
            }

            let payment = await Payments.findOne({
                where: {
                    orderId: order.id,
                    status: 'pending',
                },
                order: [['createdAt', 'DESC']],
            });

            if (!payment) {
                payment = await Payments.create({
                    orderId: order.id,
                    provider: 'paynet',
                    amount: order.totalPrice,
                    currency: 'AMD',
                    status: 'pending',
                });
            }

            const returnUrl = process.env.PAYMENT_RETURN_URL;
            const callbackUrl = process.env.PAYMENT_CALLBACK_URL;

            if (!returnUrl || !callbackUrl) {
                throw new Error('Payment URLs are missing');
            }

            const result = await paynet.createPayment({
                amount: Number(order.totalPrice),
                orderId: String(order.id),
                returnUrl,
                callbackUrl,
                idempotencyKey: `techhub-payment-${payment.id}`,
            });

            if (!result.uuid || !result.checkout_url) {
                throw new Error('Invalid Paynet response');
            }

            if (payment.paymentId && payment.paymentId !== result.uuid) {
                throw new Error('Paynet payment ID mismatch');
            }

            await payment.update({
                paymentId: result.uuid,
            });

            return res.status(200).json({
                message: 'Payment created successfully',
                checkoutUrl: result.checkout_url,
            });

        } catch (error) {
            next(error);
        }
    },

    async getByUserId(req, res, next) {
        try {
            const userId = Number(req.session?.user?.id);

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(401).json({
                    message: 'User not authorized'
                });
            }

            const orders = await Orders.findAll({
                where: { userId },
                order: [['id', 'DESC']]
            });

            return res.status(200).json({
                orders
            });

        } catch (e) {
            next(e);
        }
    },


    async getAllOrders(req, res, next) {
        try {
            const requestedPage = Number(req.query.page) || 1;
            const requestedLimit = Number(req.query.limit) || 10;

            const page = Math.max(1, Math.floor(requestedPage));
            const limit = Math.min(100, Math.max(1, Math.floor(requestedLimit)));

            const offset = (page - 1) * limit;

            const { rows, count } = await Orders.findAndCountAll({
                limit,
                offset,
                order: [['id', 'DESC']]
            });

            return res.status(200).json({
                rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    totalPages: Math.ceil(count / limit)
                }
            });

        } catch (e) {
            next(e);
        }
    }

};
