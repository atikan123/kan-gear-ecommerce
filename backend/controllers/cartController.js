const cartService = require('../services/cartService');


const addCartItems = async (req, res, next) => {
    try {
        const user_id = req.user.id;
        const { product_id, quantity } = req.body;
        if (!product_id || !quantity) {
            res.status(400).json({ message: 'ไม่มีข้อมูลสินค้าส่งมา' });
        }
        const addCart_items = await cartService.addCartItems(user_id, product_id, quantity);
        if (!addCart_items) {
            res.status(401).json({ message: 'เพิ่มสินค้าลงตะกร้าไม่ได้' });
        }
        res.status(200).json({ message: 'เพิ่มสินค้าลงตะกร้าแล้ว' });
    } catch (error) {
        next(error);
    }
};

const getAllCart = async (req, res, next) => {
    try {
        const user_id = req.user.id;
        const result = await cartService.getAllCart(user_id);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

const updateQuantity = async (req,res,next) =>{
    try{
        const {product_id,quantity} = req.body;
        const cart_items_id = req.params.id;
        const user_id = req.user.id
        const updatequantity = await cartService.updateQuantity(user_id,cart_items_id,quantity,product_id);
        res.status(200).json({
            message:'อัพเดทสินค้าแล้ว',
            data:updatequantity
        });
    }catch(error){
        next(error);
    }
}
module.exports = { addCartItems, getAllCart,updateQuantity }