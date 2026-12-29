import { Sequelize } from 'sequelize';
import { readFileSync } from 'node:fs';

const {
    MY_SQL_HOST,
    MY_SQL_PORT,
    MY_SQL_USER,
    MY_SQL_PASSWORD,
    MY_SQL_DATABASE,
} = process.env;

const ca = readFileSync('/etc/ssl/certs/ca-certificates.crt', 'utf8');


const sequelize = new Sequelize(
    MY_SQL_DATABASE,
    MY_SQL_USER,
    MY_SQL_PASSWORD,
    {
        host: MY_SQL_HOST,
        port: Number(MY_SQL_PORT),
        dialect: 'mysql',
        logging: false,

        dialectOptions: {
            ssl: {
                minVersion: 'TLSv1.2',
                ca,
                rejectUnauthorized: true
            }
        },

        pool: {
            max: 5,
            min: 1,
            acquire: 30000,
            idle: 10000
        }
    }
);

try {
    await sequelize.authenticate();
    console.log('Database Connected');
} catch (e) {
    console.error('Database Connection Error:', e);
}

export default sequelize;
