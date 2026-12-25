import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class ProductImages extends Model <
InferAttributes<ProductImages>,
InferCreationAttributes<ProductImages>
> {
    declare id: CreationOptional<number>;
    declare productId: number;
    declare image: CreationOptional<string | null>;
}

ProductImages.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        productId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        image: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    }, {
        sequelize: db,
        modelName: 'productImages',
        tableName: 'productImages',
        timestamps: true,
    },
);

export default ProductImages;