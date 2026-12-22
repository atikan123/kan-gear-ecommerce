const pool = require('../config/db');

const saveRefreshToken = async (userid,refreshtoken) =>{
    const [result] = await pool.query('INSERT INTO refresh_tokens(user_id,refresh_token) VALUES(?,?)',[userid,refreshtoken]);
    return result.insertId
}

const deleteRefreshToken = async (refresh_token) =>{
    const [result] = await pool.query('DELETE FROM refresh_tokens WHERE refresh_token = ?',[refresh_token])
    return result.affectedRows;
}

const getRefreshToken = async (refresh_token,user_id) =>{
    const [rows] = await pool.query(
        'SELECT * FROM refresh_tokens WHERE refresh_token = ? AND user_id = ?',
        [refresh_token,user_id]
    );
    return rows[0];
}
module.exports = {saveRefreshToken,deleteRefreshToken,getRefreshToken}