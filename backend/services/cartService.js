const AppError = require("../utils/AppError");
const cartModel = require("../models/cartModel");
const productModel = require('../models/productModel');
// const check_stock = async (user_id, product_id, quantity) => {
//     const result = await cartModel.getcartById(user_id, product_id, quantity);
//     if (result.stock_quantity < quantity) {
//         throw new AppError('สินค้าไม่เพียงพอ', 400);
//     }
// }

const addCartItems = async (user_id, product_id, quantity) => {
    const existingItem = await cartModel.getcartById(user_id, product_id); //ถึงสินค้าแบบไม่มีerror เพราะการที่สินค้ายังไม่มีในตะกร้าคือเรื่องปกติไม่ใช่เรื่องที่ผิด
    const productmodel = await productModel.findId(product_id);

    if (existingItem) {
        const new_quantity = existingItem.quantity + quantity;
        if (new_quantity > productmodel.stock_quantity) {
            throw new AppError('สินค้าไม่พอ', 400);
        }
        const update_quantity = await cartModel.updateQuantity(new_quantity, existingItem.cart_item_id);
        return update_quantity;
    } else {
        if (productmodel.stock_quantity < quantity) {
            throw new AppError('สินค้าไม่พอ', 400);
        }
        const addcart = await cartModel.addCart(user_id, product_id, quantity);
        return addcart;
    }
}

const getAllCart = async (user_id) => {
    const result = await cartModel.getAllCart(user_id);
    const totalPrice = result.reduce((sum, item) => {
        return sum + (Number(item.price) * item.quantity);
    }, 0); 

    return {result,totalPrice};
}

const updateQuantity = async (user_id, cart_items_id, quantity, product_id) => {
    if (quantity <= 0) {
        const deleteCartItems = await cartModel.deleteCartItems(user_id, cart_items_id);
        if (!deleteCartItems) {
            throw new AppError('ไม่พบสินค้าในตะกร้า', 404);
        }
        return { deleted: true };
    }

    const productmodel = await productModel.findId(product_id);
    if (!productmodel) {
        throw new AppError('ไม่พบสินค้านี้', 404);
    }

    if (productmodel.stock_quantity < quantity) {
        const updatequantity1 = await cartModel.updateQuantity(productmodel.stock_quantity, cart_items_id);
        return {
            quantity: productmodel.stock_quantity,
            warning: `สินค้ามีจำกัด ปรับจำนวนเป็นสูงสุดที่มีในสต็อก (${productmodel.stock_quantity} ชิ้น)`,
        };
    }

    const updatequantity2 = await cartModel.updateQuantity(quantity, cart_items_id);
    if (!updatequantity2) {
        throw new AppError('ไม่สามารถเพิ่มจำนวนสินค้าได้', 400);
    }
    return { quantity };
}
module.exports = { addCartItems, getAllCart, updateQuantity }