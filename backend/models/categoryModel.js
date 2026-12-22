const pool = require('../config/db');

const getAllCategory = async () =>{
    const [rows] = await pool.query('SELECT * FROM categories');
    return rows
}

module.exports = {getAllCategory}