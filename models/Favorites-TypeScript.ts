import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class Favorites extends Model <
InferAttributes<Favorites>,
InferCreationAttributes<Favorites>
> {
    declare id: CreationOptional<number>;
    declare userId: number;
    declare productId: number;
}

Favorites.init({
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
        modelName: 'favorites',
        tableName: 'favorites',
        timestamps: true,
    },
);

export default Favorites;