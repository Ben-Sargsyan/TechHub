import { DataTypes, Model } from 'sequelize';
import db from '../clients/db.sequelize.js';

class ChatMessages extends Model {}

ChatMessages.init({
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },

    conversationId: {
        type: DataTypes.BIGINT,
        allowNull: false
    },

    senderId: {
        type: DataTypes.BIGINT,
        allowNull: false
    },

    senderRole: {
        type: DataTypes.ENUM('user', 'admin'),
        allowNull: false
    },

    message: {
        type: DataTypes.TEXT,
        allowNull: false
    },

    isRead: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }
}, {
    sequelize: db,
    modelName: 'chatMessages',
    tableName: 'chat_messages',
    timestamps: true
});

export default ChatMessages;
