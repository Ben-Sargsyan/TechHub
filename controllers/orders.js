import HttpErrors from 'http-errors';
import Orders from '../models/Orders.js';
import Users from '../models/Users.js';

export default {
    async createOrder(req, res, next) {
        try {
            const {totalPrice, fullName, phone, email, address, city, postalCode} = req.body;
            const userId = Number(req.session?.user?.id);

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(401).json({
                    message: 'User not authorized'
                });
            }

            if (!totalPrice || !fullName || !phone || !email || !address || !city || !postalCode) {
                throw new HttpErrors(400, {
                    errors: {
                        message: 'Parameters is required',
                    },
                });
            }

            const order = await Orders.create({
                userId,
                totalPrice,
                fullName,
                phone,
                email,
                address,
                city,
                postalCode,
            });

            res.status(200).json({
                message: 'Successfully created order',
                order,
            });
        } catch (e) {
            next(e);
        }
    },


    async getByUserId(req, res, next) {
        try {
            const {userId} = req.body;

            if (!Number.isInteger(userId) || userId <= 0) {
                return res.status(401).json({
                    message: 'User not authorized'
                });
            }

            const user = await Users.findByPk(userId);

            if (!user) {
                return res.status(404).json({
                    message: 'User not found'
                });
            }

            const orders = await Orders.findAll({
                where: {
                    userId: userId
                },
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
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;

            const offset = (page - 1) * limit;


            const {rows, count} = await Orders.findAndCountAll({
                limit,
                offset,
                order: [['id', 'DESC']],
            });

            res.status(200).json({
                rows,
                pagination: {
                    total: count,
                    page,
                    limit,
                    totalPages: Math.ceil(count / limit),
                },
            });
        } catch (e) {
            next(e);
        }
    }
}