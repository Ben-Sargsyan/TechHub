import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class ProductStores extends Model <
InferAttributes<ProductStores>,
InferCreationAttributes<ProductStores>> {
    declare id: CreationOptional<number>;
    declare productId: number;
    declare storeId: number;
    declare stock: string | null;
    declare url: string | null;
    declare productPrice: string;
}

ProductStores.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        productId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        storeId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        stock: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        url: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        productPrice: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
    }, {
        sequelize: db,
        modelName: 'productStores',
        tableName: 'productStores',
        timestamps: true,
    },
);

export default ProductStores;