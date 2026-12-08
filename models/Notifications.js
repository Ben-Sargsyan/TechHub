import {DataTypes, Model} from 'sequelize';
import db from '../clients/db.sequelize.js';

class Notifications extends Model {
}

Notifications.init({
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        recipientId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        recipientRole: {
            type: DataTypes.ENUM('user', 'admin'),
            allowNull: false,
        },

        conversationId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        messageId: {
            type: DataTypes.BIGINT,
            allowNull: false,
        },

        type: {
            type: DataTypes.ENUM('chat-message'),
            defaultValue: 'chat-message',
        },

        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        message: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        isRead: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    }, {
        sequelize: db,
        modelName: 'Notifications',
        tableName: 'notifications',
        timestamps: true,
    }
);

export default Notifications;