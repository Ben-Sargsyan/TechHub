import { DataTypes, Model } from 'sequelize';
import db from '../clients/db.sequelize.js';

class OrderItems extends Model {}

OrderItems.init(
    {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        orderId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        productId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        productTitle: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },

        count: {
            type: DataTypes.INTEGER,
            allowNull: false,
            validate: {
                min: 1,
                isInt: true,
            },
        },
    },
    {
        sequelize: db,
        modelName: 'orderItems',
        tableName: 'orderItems',
        timestamps: true,
    }
);

export default OrderItems;
