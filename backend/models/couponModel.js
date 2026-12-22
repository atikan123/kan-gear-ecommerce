const pool = require('../config/db');

const getAllCoupons = async() =>{
    const [rows] = await pool.query('SELECT * FROM coupons');
    return rows;
}
const getCouponById = async (coupon_id) =>{
    const [rows] = await pool.query('SELECT * FROM coupons WHERE id =?',[coupon_id]);
    return rows[0];
}

const getUserCouponById = async (user_id,coupon_id) =>{
    const [rows] = await pool.query('SELECT * FROM user_coupons WHERE user_id = ? AND coupon_id =?',[user_id,coupon_id]);
    return rows[0];
}

const collectCoupons = async (user_id,coupon_id) =>{
    const [result] = await pool.query('INSERT INTO user_coupons(user_id,coupon_id) VALUES(?,?)',[user_id,coupon_id]);
    return result.insertId;
}

const getAllUserCoupons = async (user_id) =>{
    const [rows] = await pool.query('SELECT user_coupons.id AS user_coupons_id,coupons.id AS coupons_id,coupons.code,coupons.discount_percent,coupons.min_order_amount,user_coupons.is_used FROM user_coupons INNER JOIN coupons ON coupons.id = user_coupons.coupon_id WHERE user_id = ? AND is_used = 0',[user_id]);
    return rows
}

const updateStatusUserCoupon = async (connection,user_id,coupon_id) =>{
    const [result] = await connection.query(
        'UPDATE user_coupons SET is_used = 1 WHERE user_id = ? AND coupon_id = ? AND is_used = 0',
        [user_id,coupon_id]
    );
    return result.affectedRows;
}

const refundCoupon = async (connection,user_id,coupon_id) =>{
    const [result] = await connection.query('UPDATE user_coupons SET is_used = 0 WHERE user_id = ? AND coupon_id = ?',[user_id,coupon_id]);
    return result.affectedRows;
}
module.exports = {
    getAllCoupons,
    getCouponById,
    getUserCouponById,
    collectCoupons,
    getAllUserCoupons,
    updateStatusUserCoupon,
    refundCoupon
}