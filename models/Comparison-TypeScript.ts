import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class Comparison extends Model <
InferAttributes<Comparison>,
InferCreationAttributes<Comparison>
> {
    declare id: CreationOptional<number>;
    declare userId: number;
    declare productId: number;
}

Comparison.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        userId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        productId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },
    }, {
        sequelize: db,
        modelName: 'comparison',
        tableName: 'comparison',
        timestamps: true,
    },
);

export default Comparison;