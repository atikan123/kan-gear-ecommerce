const { DB_HOST, DB_PORT, DB_PASSWORD, DB_USER, DB_NAME, DB_SSL } = require('./env');
const db = require('mysql2/promise');

const pool = db.createPool({
  host: DB_HOST,
  port: Number(DB_PORT),
  password: DB_PASSWORD,
  database: DB_NAME,
  user: DB_USER,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(DB_SSL && {
    ssl: {
      rejectUnauthorized: false,
    },
  }),
});

module.exports = pool;
