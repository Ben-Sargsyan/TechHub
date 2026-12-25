import {
    DataTypes,
    Model,
    type CreationOptional,
    type InferAttributes,
    type InferCreationAttributes
} from 'sequelize';

import md5 from 'md5';
import db from '../clients/db.sequelize-TypeScript.js';

import type {
    UserRole,
    UserStatus,
    UserAccountStatus
} from '../types/user.js';

const PASSWORD_SECRET = process.env.PASSWORD_SECRET;

class Users extends Model<
    InferAttributes<Users>,
    InferCreationAttributes<Users>
    > {
    declare id: CreationOptional<number>;
    declare name: string;
    declare email: string;
    declare password: string;
    declare birthDate: string;

    declare phoneNumber: CreationOptional<string | null>;
    declare googleId: CreationOptional<string | null>;
    declare accountStatus: CreationOptional<UserStatus | null>;
    declare avatar: CreationOptional<string | null>;
    declare status: CreationOptional<UserAccountStatus | null>;
    declare activationToken: CreationOptional<string | null>;
    declare resetToken: CreationOptional<string | null>;
    declare role: CreationOptional<UserRole | null>;

    static hashPassword(password: string): string {
        if (!PASSWORD_SECRET) {
            throw new Error('PASSWORD_SECRET is not defined');
        }

        return md5(md5(password) + PASSWORD_SECRET);
    }
}

Users.init(
    {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true
        },

        name: {
            type: DataTypes.STRING,
            allowNull: false
        },

        email: {
            type: DataTypes.STRING,
            allowNull: false
        },

        password: {
            type: DataTypes.STRING,
            allowNull: false,

            set(value: string) {
                this.setDataValue('password', Users.hashPassword(value));
            }
        },

        birthDate: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },

        phoneNumber: {
            type: DataTypes.STRING
        },

        googleId: {
            type: DataTypes.STRING
        },

        accountStatus: {
            type: DataTypes.STRING,
            defaultValue: 'active'
        },

        avatar: {
            type: DataTypes.STRING
        },

        status: {
            type: DataTypes.STRING,
            defaultValue: 'pending'
        },

        activationToken: {
            type: DataTypes.STRING
        },

        resetToken: {
            type: DataTypes.STRING
        },

        role: {
            type: DataTypes.STRING,
            defaultValue: 'user'
        }
    },
    {
        sequelize: db,
        modelName: 'users',
        tableName: 'users',
        timestamps: true
    }
);

export default Users;
