import session from 'express-session';
import MySqlStoreFactory from 'express-mysql-session';
import { readFileSync } from 'node:fs';

const MySqlStore = MySqlStoreFactory(session);

const {
    MY_SQL_HOST,
    MY_SQL_PORT,
    MY_SQL_USER,
    MY_SQL_PASSWORD,
    MY_SQL_DATABASE,
} = process.env;

const ca = readFileSync(
    new URL('../certs/ca.pem', import.meta.url),
    'utf8'
);

const options = {
    host: MY_SQL_HOST,
    port: Number(MY_SQL_PORT),
    user: MY_SQL_USER,
    password: MY_SQL_PASSWORD,
    database: MY_SQL_DATABASE,

    ssl: {
        ca,
        rejectUnauthorized: true
    },

    createDatabaseTable: true,

    schema: {
        tableName: 'sessions'
    }
};

const sessionStore = new MySqlStore(options);

export default sessionStore;
