const AppError = require("../utils/AppError");
const addressModel = require('../models/addressModel');

const getAllAddress = async (user_id) => {
    const result = await addressModel.getAllAddress(user_id);
    return result
}

const updateAddress = async (user_id, address_id, { recipient_name, phone, full_address }) => {

    if (recipient_name === undefined && phone === undefined && full_address === undefined) {
        throw new AppError('กรุณาส่งข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 รายการ', 400);
    }

    // 2. ดักกรณีส่ง "ข้อความว่างเปล่า" หรือ "เว้นวรรคล้วน" มาในช่องที่มีการส่งค่า
    if (recipient_name !== undefined && recipient_name.trim() === '') {
        throw new AppError('ชื่อผู้รับห้ามเป็นค่าว่าง', 400);
    }
    if (phone !== undefined && phone.trim() === '') {
        throw new AppError('เบอร์โทรศัพท์ห้ามเป็นค่าว่าง', 400);
    }
    if (full_address !== undefined && full_address.trim() === '') {
        throw new AppError('ที่อยู่ห้ามเป็นค่าว่าง', 400);
    }

    const getaddress = await addressModel.getAddressById(user_id, address_id);
    if (!getaddress) {
        throw new AppError('ไม่มีที่อยู่นี้ในระบบ', 400)
    }
    // ถ้า recipient_name !== undefined ประมาณว่า ถ้า ไม่เท่ากับundefined ก็จะเป็นจริง 
    // recipient_name.trim() ก็จะถูกเรียกใช้ แต่ถ้าเงื่อนไข ไม่ตรงก็ อันหลังทำแทน
    const data = {
        recipient_name: recipient_name !== undefined ? recipient_name.trim() : getaddress.recipient_name,
        phone: phone !== undefined ? phone.trim() : getaddress.phone,
        full_address: full_address !== undefined ? full_address.trim() : getaddress.full_address
    };

    const result = await addressModel.updateAddress(user_id, address_id, data);
    if (!result) {
        throw new AppError('ไม่สามารถอัพเดทได้', 400)
    }
    return result;
}

const createAddress = async (user_id,{recipient_name,phone,full_address}) =>{
    if (recipient_name === undefined && phone === undefined && full_address === undefined) {
        throw new AppError('กรุณาส่งข้อมูลที่ต้องการมาให้ครบ', 400);
    }

    // 2. ดักกรณีส่ง "ข้อความว่างเปล่า" หรือ "เว้นวรรคล้วน" มาในช่องที่มีการส่งค่า
    if (recipient_name !== undefined && recipient_name.trim() === '') {
        throw new AppError('ชื่อผู้รับห้ามเป็นค่าว่าง', 400);
    }
    if (phone !== undefined && phone.trim() === '') {
        throw new AppError('เบอร์โทรศัพท์ห้ามเป็นค่าว่าง', 400);
    }
    if (full_address !== undefined && full_address.trim() === '') {
        throw new AppError('ที่อยู่ห้ามเป็นค่าว่าง', 400);
    }

    const result = await addressModel.createAddress(user_id,{recipient_name,phone,full_address});
    if(!result){
        throw new AppError('ไม่สามารถเพิ่มที่อยู่ได้',400);
    }
    return result
}
module.exports = { getAllAddress, updateAddress,createAddress }