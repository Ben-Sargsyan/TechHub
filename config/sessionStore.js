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

const ca = readFileSync('/etc/ssl/certs/ca-certificates.crt', 'utf8');


const pool = mysql.createPool({
    host: MY_SQL_HOST,
    port: Number(MY_SQL_PORT),
    user: MY_SQL_USER,
    password: MY_SQL_PASSWORD,
    database: MY_SQL_DATABASE,
    ssl: {
        minVersion: 'TLSv1.2',
        ca,
        rejectUnauthorized: true
    }
});

const options = {
    createDatabaseTable: true,
    schema: {
        tableName: 'sessions'
    }
};

const sessionStore = new MySqlStore(options, pool);

export default sessionStore;
