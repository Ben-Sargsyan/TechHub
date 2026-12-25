import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class Products extends Model <
InferAttributes<Products>,
InferCreationAttributes<Products>
> {
    declare id: CreationOptional<number>;
    declare title: string;
    declare slug: CreationOptional<string>;
    declare description: string | null;
    declare image: string | null;
    declare price: string;
    declare brandId: number;
    declare categoryId: number;
}

Products.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        slug: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        description: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        image: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        price: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },

        brandId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        categoryId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },
    }, {
        sequelize: db,
        modelName: 'products',
        tableName: 'products',
        timestamps: true,


        hooks: {
            beforeValidate: (product) => {
                if (product.title) {
                    product.slug = product.title
                        .trim()
                        .toLowerCase()
                        .replace(/\s+/g, '-');
                }
            }
        }
    },
);

export default Products;