const addressService = require('../services/addressService');

const getAllAddress = async (req,res,next) =>{
    try{
        const user_id = req.user.id;
        const result = await addressService.getAllAddress(user_id);
        return res.status(200).json(result);
    }catch{
        next(error);
    }
}

const updateAddress = async (req,res,next) =>{
    try{
        const user_id = req.user.id;
        const address_id = req.params.id;
        const {recipient_name,phone,full_address} = req.body;
        const result = await addressService.updateAddress(user_id,address_id,{recipient_name,phone,full_address});
        return res.status(200).json({message:'อัพเดทเสร็จสิ้น'});
    }catch(error){
        next(error);
    }
}

const createAddress = async (req,res,next) =>{
    try{
        const user_id = req.user.id;
        const {recipient_name,phone,full_address} = req.body;
        const result = await addressService.createAddress(user_id,{recipient_name,phone,full_address});
        return res.status(200).json({message:'เพิ่มที่อยู่ใหม่แล้ว'});
    }catch{
        next(error);
    }
}
module.exports = {getAllAddress,updateAddress,createAddress}