const couponService = require('../services/couponService');

const getAllCoupons = async (req,res,next) =>{
    try{
        const result = await couponService.getAllCoupons();
        return res.status(200).json(result);
    }catch(error){
        next(error);
    }
}

const collectCoupons = async (req,res,next) =>{
    try{
        const coupon_id = req.params.id;
        const user_id = req.user.id;
        const result = await couponService.collectCoupons(user_id,coupon_id);
        return res.status(200).json({message:'เก็บคูปองสำเร็จ'});
    }catch(error){
        next(error);
    }
}

const getAllUserCoupons = async (req,res,next) =>{
    try{
        const user_id = req.user.id;
        const result = await couponService.getAllUserCoupons(user_id);
        return res.status(200).json(result);
    }catch{
        next(error);
    }
}
module.exports = {getAllCoupons,collectCoupons,getAllUserCoupons}