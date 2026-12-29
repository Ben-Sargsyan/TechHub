import { DataTypes, Model } from 'sequelize';
import db from '../clients/db.sequelize.js';

class WebhookDeliveries extends Model {}

WebhookDeliveries.init(
    {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },
        deliveryId: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        status: {
            type: DataTypes.ENUM('processing', 'processed', 'failed'),
            allowNull: false,
            defaultValue: 'processing',
        },
    },
    {
        sequelize: db,
        modelName: 'webhookDeliveries',
        tableName: 'webhook_deliveries',
        timestamps: true,
    }
);

export default WebhookDeliveries;