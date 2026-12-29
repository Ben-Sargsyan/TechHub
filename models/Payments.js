import { DataTypes, Model } from 'sequelize';
import db from '../clients/db.sequelize.js';

class Payments extends Model {}

Payments.init(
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

        provider: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'paynet',
        },

        paymentId: {
            type: DataTypes.STRING,
            allowNull: true,
            unique: true,
        },

        amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },

        currency: {
            type: DataTypes.STRING(3),
            allowNull: false,
            defaultValue: 'AMD',
        },

        status: {
            type: DataTypes.ENUM(
                'pending',
                'completed',
                'failed',
                'expired'
            ),
            allowNull: false,
            defaultValue: 'pending',
        },
    },
    {
        sequelize: db,
        modelName: 'payments',
        tableName: 'payments',
        timestamps: true,
    }
);

export default Payments;
