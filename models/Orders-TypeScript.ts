import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import type {orderStatus} from "../types/order.js";

import db from '../clients/db.sequelize-TypeScript.js';

class Orders extends Model <
InferAttributes<Orders>,
InferCreationAttributes<Orders>
> {
    declare id: CreationOptional<number>;
    declare userId: number;
    declare fullName: string;
    declare phone: string;
    declare email: string;
    declare address: string;
    declare city: string;
    declare postalCode: string;
    declare status: CreationOptional<orderStatus>;
    declare totalPrice: string | null;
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
            allowNull: true,
        },
    }, {
        sequelize: db,
        modelName: 'orders',
        tableName: 'orders',
        timestamps: true,
    },
);

export default Orders;
