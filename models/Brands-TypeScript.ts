import {
    DataTypes,
    Model,
    type CreationOptional,
    type InferAttributes,
    type InferCreationAttributes
} from 'sequelize';

import db from '../clients/db.sequelize-TypeScript.js';

class Brands extends Model<
    InferAttributes<Brands>,
    InferCreationAttributes<Brands>
> {
    declare id: CreationOptional<number>;
    declare name: string;
    declare logo: string | null;
}

Brands.init(
    {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true
        },

        name: {
            type: DataTypes.STRING,
            allowNull: false
        },

        logo: {
            type: DataTypes.STRING
        }
    },
    {
        sequelize: db,
        modelName: 'brands',
        tableName: 'brands',
        timestamps: true
    }
);

export default Brands;
