import {
    DataTypes,
    Model,
    type CreationOptional,
    type InferAttributes,
    type InferCreationAttributes
} from 'sequelize';

import db from '../clients/db.sequelize-TypeScript.js';

class Categories extends Model <
InferAttributes<Categories>,
InferCreationAttributes<Categories>
> {
   declare id: CreationOptional<number>;
   declare name: string;
   declare slug: string;
   declare icon: string | null
}

Categories.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        slug: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        icon: {
            type: DataTypes.STRING,
        },
    }, {
        sequelize: db,
        modelName: 'categories',
        tableName: 'categories',
        timestamps: true,

        hooks: {
            beforeValidate: (category) => {
                if (category.name) {
                    category.slug = category.name
                        .trim()
                        .toLowerCase()
                        .replace(/\s+/g, '-');
                }
            }
        }
    },
);

export default Categories;