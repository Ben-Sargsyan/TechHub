import { DataTypes, Model } from 'sequelize';
import db from '../clients/db.sequelize.js';

class Products extends Model {
    static lower(value) {
        return value.toLowerCase();
    }
}

Products.init(
    {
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
        },

        image: {
            type: DataTypes.STRING,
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
    },
    {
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
            },
        },
    }
);

export default Products;
