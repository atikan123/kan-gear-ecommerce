const orderService = require('../services/orderService');

const createOrder = async (req, res, next) => {
  try {
    const { coupon_id, address_id } = req.body;
    const user_id = req.user.id;
    const createOrder = await orderService.createOrder(user_id, { coupon_id, address_id });
    return res.status(200).json({ message: 'ยืนยันคำสั่งซื้อแล้ว' });
  } catch (error) {
    next(error);
  }
}

const getAllOrders = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const result = await orderService.getAllOrders(user_id);
    return res.status(200).json(result);
  } catch (error) {
    next(error)
  }
}

const getOrderById = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const order_id = req.params.id;
    const result = await orderService.getOrderById(user_id,order_id);
    return res.status(200).json(result);
  } catch (error) {
    next(error)
  }
}

const cancelOrder = async (req,res,next) => {
  try{
    const user_id = req.user.id;
    const order_id = req.params.id;
    const cancelOrder = await orderService.cancelOrder(user_id,order_id);
    return res.status(200).json({message:"ยกเลิกออเดอร์เสร็จสิ้น"})
  }catch(error){
    next(error)
  }
}

const payOrder = async (req,res,next) =>{
  try{
    const user_id = req.user.id;
    const order_id = req.params.id;
    const pay = await orderService.payOrder(user_id,order_id);
    return res.status(200).json({message:'ชำระเงินเสร็จสิ้นขอบคุณที่ใช้บริการ'});
  }catch(error){
    next(error);
  }
}


const orderCompleted = async (req,res,next) =>{
  try{
    const user_id = req.user.id;
    const result = await orderService.orderCompleted(user_id);
    return res.status(200).json(result);
  }catch(error){
    next(error);
  }
}

const orderCancelled = async (req,res,next) =>{
  try{
    const user_id = req.user.id;
    const result = await orderService.orderCancelled(user_id);
    return res.status(200).json(result);
  }catch(error){
    next(error);
  }
}

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  cancelOrder,
  payOrder,
  orderCompleted,
  orderCancelled
}