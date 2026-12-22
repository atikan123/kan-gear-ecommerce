const couponModel = require('../models/couponModel');
const AppError = require('../utils/AppError');

const getAllCoupons = async () =>{
    const result = await couponModel.getAllCoupons();
    return result;
}

const collectCoupons = async (user_id,coupon_id) =>{
    const getcoupon = await couponModel.getCouponById(coupon_id);
    if(!getcoupon){
        throw new AppError('ไม่มีคูปองนี้ในระบบ',400);
    }

    const getusercoupon = await couponModel.getUserCouponById(user_id,coupon_id);
    if(getusercoupon && getusercoupon.is_used === 1){
        throw new AppError('คูปองถูกใช้ไปแล้ว',400);
    }

    if(getusercoupon){
        throw new AppError('มีคูปองนี้อยู่แล้ว',400);
    }
    
    const result = await couponModel.collectCoupons(user_id,coupon_id);
    return result
}

const getAllUserCoupons = async (user_id) =>{
    const result = await couponModel.getAllUserCoupons(user_id);
    return result;
}
module.exports = {getAllCoupons,collectCoupons,getAllUserCoupons}