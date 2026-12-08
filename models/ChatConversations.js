import { DataTypes, Model } from 'sequelize';
import db from '../clients/db.sequelize.js';

class ChatConversations extends Model {}

ChatConversations.init({
    id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true
    },

    userId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        unique: true,
    },

    status: {
        type: DataTypes.ENUM('open', 'closed'),
        allowNull: false,
        defaultValue: 'open'
    },

    lastMessageAt: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    sequelize: db,
    modelName: 'chatConversations',
    tableName: 'chat_conversations',
    timestamps: true
});

export default ChatConversations;
