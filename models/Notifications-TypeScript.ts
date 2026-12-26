import {
    DataTypes,
    Model,
    type InferAttributes,
    type InferCreationAttributes,
    type CreationOptional,
} from "sequelize";

import type {recipientRole, notificationType} from "../types/notification.js";

import db from '../clients/db.sequelize-TypeScript.js';

class Notifications extends Model <
    InferAttributes<Notifications>,
    InferCreationAttributes<Notifications>
> {
    declare id: CreationOptional<number>;
    declare recipientId: number;
    declare recipientRole: recipientRole;
    declare conversationId: number;
    declare messageId: number;
    declare type: CreationOptional<notificationType>;
    declare title: string;
    declare message: string;
    declare isRead: CreationOptional<boolean>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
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
        modelName: 'Notifications',
        tableName: 'notifications',
        timestamps: true,
    }
);

export default Notifications;