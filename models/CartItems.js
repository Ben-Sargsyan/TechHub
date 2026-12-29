import { DataTypes, Model } from 'sequelize';
import db from '../clients/db.sequelize.js';

class CartItems extends Model {}

CartItems.init(
    {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        cartId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        productId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        count: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
            validate: {
                min: 1,
                isInt: true,
            },
        },
    },
    {
        sequelize: db,
        modelName: 'cartItems',
        tableName: 'cartItems',
        timestamps: true,
    }
);

export default CartItems;
