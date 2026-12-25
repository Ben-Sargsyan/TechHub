import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class OrderItems extends Model <
InferAttributes<OrderItems>,
InferCreationAttributes<OrderItems>
> {
    declare id: CreationOptional<number>;
    declare orderId: number;
    declare productId: number;
    declare count: string | null;
}

OrderItems.init({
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

        count: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    }, {
        sequelize: db,
        modelName: 'orderItems',
        tableName: 'orderItems',
        timestamps: true,
    },
);

export default OrderItems;