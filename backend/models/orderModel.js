const pool = require('../config/db');

const createOrder = async (connection, { user_id, coupon_id, shipping_address, total_amount }) => {
    const [result] = await connection.query(
        'INSERT INTO orders(user_id,coupon_id,shipping_address,total_amount) VALUES(?,?,?,?)',
        [user_id, coupon_id || null, shipping_address, total_amount]
    );
    return result.insertId;
};

const createOrderItems = async (connection, { order_id, product_id, quantity, price_at_purchase }) => {
    const [result] = await connection.query(
        'INSERT INTO order_items(order_id,product_id,quantity,price_at_purchase) VALUES(?,?,?,?)',
        [order_id, product_id, quantity, price_at_purchase]
    );
    return result.insertId;
};

const reduce_stock = async (connection, product_id, quantity) => {
    const [result] = await connection.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ? ',
        [quantity, product_id, quantity]
    );
    return result.affectedRows;
};

const getAllOrders = async (user_id, db = pool) => {
    const [rows] = await db.query(
        "SELECT o.id as order_id,o.status, p.id as product_id, p.name , p.image_url , o.total_amount, oi.quantity ,oi.price_at_purchase FROM orders o INNER JOIN order_items oi ON o.id = oi.order_id INNER JOIN products p ON p.id = oi.product_id WHERE o.user_id = ? AND o.status = 'PENDING_PAYMENT' ORDER BY o.id DESC ",
        [user_id]
    );
    return rows;
};

const getOrderById = async (user_id, order_id, db = pool) => {
    const [rows] = await db.query(
        "SELECT p.id AS product_id,p.name,p.image_url ,o.id AS order_id ,o.shipping_address,o.total_amount,o.status,o.coupon_id,oi.quantity,oi.price_at_purchase FROM orders o INNER JOIN order_items oi ON o.id = oi.order_id INNER JOIN products p ON p.id = oi.product_id WHERE o.user_id = ? AND o.id = ? AND o.status = 'PENDING_PAYMENT'",
        [user_id, order_id]
    );
    return rows;
};

const updateStatusOrder = async (user_id, order_id, db = pool) => {
    const [result] = await db.query(
        "UPDATE orders SET status = 'CANCELLED' WHERE user_id = ? AND id =?",
        [user_id, order_id]
    );
    return result.affectedRows;
};

const payOrder = async (user_id, order_id) => {
    const [result] = await pool.query(
        "UPDATE orders SET status = 'PAID' WHERE user_id = ? AND id = ? AND status = 'PENDING_PAYMENT'",
        [user_id, order_id]
    );
    return result.affectedRows;
};

const orderCompleted = async (user_id) => {
    const [rows] = await pool.query(
        "SELECT o.status, o.total_amount, o.id AS order_id, oi.price_at_purchase, oi.quantity, p.name, p.image_url, p.id AS product_id FROM orders o INNER JOIN order_items oi ON oi.order_id = o.id INNER JOIN products p ON p.id = oi.product_id WHERE user_id = ? AND o.status = 'PAID'",
        [user_id]
    );
    return rows;
};

const orderCancelled = async (user_id) => {
    const [rows] = await pool.query(
        "SELECT o.status, o.total_amount, o.id AS order_id, oi.price_at_purchase, oi.quantity, p.name, p.image_url, p.id AS product_id FROM orders o INNER JOIN order_items oi ON oi.order_id = o.id INNER JOIN products p ON p.id = oi.product_id WHERE user_id = ? AND o.status = 'CANCELLED'",
        [user_id]
    );
    return rows;
};

module.exports = {
    createOrder,
    createOrderItems,
    reduce_stock,
    getAllOrders,
    getOrderById,
    updateStatusOrder,
    payOrder,
    orderCompleted,
    orderCancelled
};
