import {DataTypes, Model} from 'sequelize';
import db from '../clients/db.sequelize.js';

class PaymentMethods extends Model {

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