const pool = require('../config/db');

const getcartById = async (user_id,product_id) =>{
    const [rows] = await pool.query('SELECT cart_items.id AS cart_item_id,cart_items.quantity,products.id AS product_id,products.name,products.price,products.stock_quantity,products.image_url FROM cart_items INNER JOIN products ON cart_items.product_id = products.id  WHERE cart_items.user_id = ? AND cart_items.product_id =?',[user_id,product_id]);
    return rows[0]
}

const updateQuantity = async (quantity,cart_items_id) =>{
    const [result] = await pool.query('UPDATE cart_items SET quantity = ? WHERE id =?',[quantity,cart_items_id]);
    return result.affectedRows;
}

const addCart = async (user_id, product_id, quantity) =>{
    const [result] = await pool.query('INSERT INTO cart_items(user_id, product_id, quantity) VALUES(?,?,?)',[user_id, product_id, quantity]);
    return result.insertId;
}

const getAllCart = async (user_id) =>{
    const [rows] = await pool.query('SELECT cart_items.id AS cart_item_id,cart_items.quantity,products.id AS product_id,products.name,products.price,products.stock_quantity,products.image_url FROM cart_items INNER JOIN products ON products.id = cart_items.product_id WHERE user_id = ?',[user_id]);
    return rows
}

const deleteCartItems = async (user_id,cart_items_id) =>{
    const [result] = await pool.query('DELETE FROM cart_items WHERE id = ? AND user_id =?',[cart_items_id,user_id]);
    return result.affectedRows;
}

const clearCart = async (connection,user_id) =>{
    const [result] = await connection.query('DELETE FROM cart_items WHERE user_id = ?',[user_id]);
    return result.affectedRows;
}
module.exports = {
    getcartById,
    updateQuantity,
    addCart,
    getAllCart,
    deleteCartItems,
    clearCart
}