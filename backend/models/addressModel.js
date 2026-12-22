const pool = require('../config/db');

const getAllAddress = async (user_id) =>{
    const [rows] = await pool.query('SELECT * FROM addresses WHERE user_id = ?',[user_id]);
    return rows;
}

const getAddressById = async (user_id,id) =>{
    const [rows] = await pool.query('SELECT * FROM addresses WHERE user_id =? AND id = ?',[user_id,id]);
    return rows[0];
}

const updateAddress = async (user_id,address_id,{recipient_name,phone,full_address}) =>{
    const [result] = await pool.query('UPDATE addresses SET recipient_name = ?,phone = ?,full_address = ? WHERE id = ? AND user_id = ?',[recipient_name,phone,full_address,address_id,user_id]);
    return result.affectedRows;
}

const createAddress = async (user_id,{recipient_name,phone,full_address}) =>{
    const [result] = await pool.query('INSERT INTO addresses(user_id,recipient_name,phone,full_address) VALUES(?,?,?,?)',[user_id,recipient_name,phone,full_address]);
    return result.insertId;
}
module.exports = {getAllAddress,getAddressById,updateAddress,createAddress};