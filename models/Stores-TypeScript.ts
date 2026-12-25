import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class Stores extends Model <
InferAttributes<Stores>,
InferCreationAttributes<Stores>
> {
    declare id: CreationOptional<number>;
    declare name : string | null;
    declare logo: string | null;
    declare website: string | null;
    declare address: string | null;
    declare phone: string | null;
}

Stores.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        name: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        logo: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        website: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        address: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        phone: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    }, {
        sequelize: db,
        modelName: 'stores',
        tableName: 'stores',
        timestamps: true,
    },
);

export default Stores;