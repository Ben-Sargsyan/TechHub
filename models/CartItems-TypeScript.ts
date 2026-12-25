import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class CartItems extends Model <
InferAttributes<CartItems>,
InferCreationAttributes<CartItems>
> {
    declare id: CreationOptional<number>;
    declare cardId: number | string;
    declare productId: number | string;
    declare count?: CreationOptional<number>;
}

CartItems.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        cardId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        productId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        count: {
            type: DataTypes.STRING,
            defaultValue: 1,
        },
    }, {
        sequelize: db,
        modelName: 'cartItems',
        tableName: 'cartItems',
        timestamps: true,
    },
);

export default CartItems;