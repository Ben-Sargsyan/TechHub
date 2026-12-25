import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class Specifications extends Model <
InferAttributes<Specifications>,
InferCreationAttributes<Specifications>
> {
    declare id: CreationOptional<number>;
    declare productId: number;
    declare display: string | null;
    declare processor: string | null;
    declare ram: string | null;
    declare storage: string | null;
    declare camera: string | null;
    declare battery: string | null;
    declare weight: string | null;
    declare os: string | null;
    declare color: string | null;
}

Specifications.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        productId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        display: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        processor: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        ram: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        storage: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        camera: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        battery: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        weight: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        os: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        color: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    }, {
        sequelize: db,
        modelName: 'specifications',
        tableName: 'specifications',
        timestamps: true,
    },
);

export default Specifications;