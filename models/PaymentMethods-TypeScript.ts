import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import db from '../clients/db.sequelize-TypeScript.js';

class PaymentMethods extends Model <
InferAttributes<PaymentMethods>,
InferCreationAttributes<PaymentMethods>
> {
    declare id: CreationOptional<number>;
    declare userId: number;
    declare cardholderNumber: string;
    declare cardholderName: string;
    declare expiryDate: string;
    declare cvv: string;
}

PaymentMethods.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        userId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        cardholderNumber: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        cardholderName: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        expiryDate: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        cvv: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize: db,
        modelName: 'paymentMethods',
        tableName: 'paymentMethods',
        timestamps: true,
    }
);

export default PaymentMethods;