import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import type {chatStatus} from "../types/chatConversation.js";

import db from '../clients/db.sequelize-TypeScript.js';

class ChatConversations extends Model<
    InferAttributes<ChatConversations>,
    InferCreationAttributes<ChatConversations>
> {
    declare id: CreationOptional<number>;
    declare userId: number;
    declare status: CreationOptional<chatStatus>;
    declare lastMessageAt: Date | null;
}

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
