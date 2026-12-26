import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import type {senderRole} from "../types/chatMessage.js";

import db from '../clients/db.sequelize-TypeScript.js';

class ChatMessages extends Model <
InferAttributes<ChatMessages>,
InferCreationAttributes<ChatMessages>
> {
    declare id: CreationOptional<number>;
    declare conversationId: number;
    declare senderId: number;
    declare senderRole: senderRole;
    declare message: string;
    declare isRead: CreationOptional<boolean>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
}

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
    },

    createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
    },

    updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
    },
}, {
    sequelize: db,
    modelName: 'chatMessages',
    tableName: 'chat_messages',
    timestamps: true
});

export default ChatMessages;
