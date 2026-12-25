import {
    DataTypes,
    Model,
    type CreationOptional,
    type InferAttributes,
    type InferCreationAttributes
} from 'sequelize';

import db from '../clients/db.sequelize-TypeScript.js';

class Carts extends Model <
InferAttributes<Carts>,
InferCreationAttributes<Carts>> {
    declare id: CreationOptional<number>;
    declare userId: number | string;
}

Carts.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        userId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },
    }, {
        sequelize: db,
        modelName: 'carts',
        tableName: 'carts',
        timestamps: true,
    },
);

export default Carts;