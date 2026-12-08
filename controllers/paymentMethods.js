import HttpErrors from 'http-errors';
import PaymentMethods from "../models/PaymentMethods.js";
import Users from '../models/Users.js';

export default {
    async createPaymentMethod(req, res, next) {
        try {
            const userId = req.session.user.id;
            const {cardholderNumber, cardholderName, expiryDate, cvv} = req.body;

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

            if (!cardholderNumber || !cardholderName || !expiryDate || !cvv) {
                throw new HttpErrors(400, {
                    errors: {
                        message: 'Parameters is required',
                    },
                });
            }

            const paymentMethod = await PaymentMethods.create({
                userId,
                cardholderNumber,
                cardholderName,
                expiryDate,
                cvv,
            });

            res.status(200).json({
                message: 'Payment method created successfully',
                paymentMethod,
            });
        } catch (e) {
            next(e);
        }
    },

    async getAll(req, res, next) {
        try {
            const userId = req.session.user.id;

            const paymentMethods = await PaymentMethods.findAll({
                where: {
                    userId: userId
                },
                attributes: [
                    'id',
                    'cardholderNumber',
                    'cardholderName',
                    'expiryDate',
                    'cvv',
                    'createdAt'
                ],
                order: [
                    ['createdAt', 'DESC']
                ]
            });

            res.json({
                paymentMethods
            });

        } catch (e) {
            next(e);
        }
    },

    async deletePaymentMethod(req, res, next) {
        try {
            const {id} = req.params;
            const userId = req.session.user.id;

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

            const paymentMethod = await PaymentMethods.findOne({
                where: {
                    id,
                    userId: userId,
                },
            });

            await paymentMethod.destroy();

            res.status(200).json({
                message: 'Payment method deleted successfully',
            });
        } catch (e) {
            next(e);
        }
    },

    async find(req, res, next) {
        try {
            const userId = req.session.user.id;
            const { cardNumber } = req.query;

            const paymentMethod = await PaymentMethods.findOne({
                where: {
                    userId,
                    cardholderNumber: cardNumber
                },
                attributes: [
                    'id',
                    'cardholderNumber',
                    'cardholderName',
                    'expiryDate'
                ]
            });

            if (!paymentMethod) {
                return res.status(404).json({
                    message: 'Card not found'
                });
            }

            res.json({
                paymentMethod
            });

        } catch (e) {
            next(e);
        }
    },

    async paidData(req, res, next) {
        try {
            const userId = req.session.user.id;
            const {cardholderNumber, expiryDate, cvv} = req.body;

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

            const paymentMethod = await PaymentMethods.findOne({
                where: {
                    userId: userId,
                    cardholderNumber,
                    expiryDate,
                    cvv,
                }
            });

            if (!paymentMethod) {
                throw new HttpErrors(404, {
                    errors: {
                        message: 'Payment method not found',
                    },
                });
            }

            res.status(200).json({
                paymentMethod,
            });
        } catch (e) {
            next(e);
        }
    }
}