import {DataTypes, Model} from 'sequelize';
import db from '../clients/db.sequelize.js';

class Orders extends Model {

}

Orders.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        userId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        fullName: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        phone: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        email: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        address: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        city: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        postalCode: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        status: {
            type: DataTypes.ENUM('pending', 'processing', 'shipped', 'completed', 'cancelled'),
            defaultValue: 'pending',
        },

        totalPrice: {
            type: DataTypes.STRING,
        },
    }, {
        sequelize: db,
        modelName: 'orders',
        tableName: 'orders',
        timestamps: true,
    },
);

export default Orders;
