import session from 'express-session';
import MySqlStoreFactory from 'express-mysql-session';
import mysql from 'mysql2/promise';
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
    new URL('../certs/isrgrootx1.pem', import.meta.url),
    'utf8'
);

const connectionPool = mysql.createPool({
    host: MY_SQL_HOST,
    port: Number(MY_SQL_PORT),
    user: MY_SQL_USER,
    password: MY_SQL_PASSWORD,
    database: MY_SQL_DATABASE,
    ssl: {
        ca,
        minVersion: 'TLSv1.2',
        rejectUnauthorized: true
    }
});

const options = {
    createDatabaseTable: true,
    schema: {
        tableName: 'sessions'
    }
};

// Передаём готовый пул вторым аргументом
const sessionStore = new MySqlStore(options, connectionPool);

export default sessionStore;
