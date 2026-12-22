const pool = require('../config/db');
const addressModel = require('../models/addressModel');
const cartModel = require('../models/cartModel');

const couponModel = require('../models/couponModel');
const orderModel = require('../models/orderModel');
const productModel = require('../models/productModel');

const AppError = require('../utils/AppError');



const createOrder = async (user_id, { address_id, coupon_id }) => {
    const address = await addressModel.getAddressById(user_id, address_id);
    if (!address) {
        throw new AppError('ไม่มีที่อยู่นี้', 400);
    }

    const cart = await cartModel.getAllCart(user_id);
    if (cart.length === 0) {
        throw new AppError('ไม่มีสินค้าในตะกร้า', 400);
    }

    const totalPrice = cart.reduce((sum, items) => {
        return sum + (Number(items.price) * items.quantity);
    }, 0)

    let discounted = 0;
    if (coupon_id) {
        const coupon = await couponModel.getCouponById(coupon_id);
        if (!coupon) {
            throw new AppError('ไม่มีคูปองนี้ในระบบ', 400);
        }

        const user_coupon = await couponModel.getUserCouponById(user_id, coupon_id);
        if (!user_coupon) {
            throw new AppError("ผู้ใช้ไม่มีคูปองนี้", 400);
        }

        if (totalPrice < coupon.min_order_amount) {
            throw new AppError('ราคารวมไม่ถึงใช้คูปองนี้ไม่ได้', 400);
        }

        if (user_coupon.is_used === 1) {
            throw new AppError('คูปองนี้เคยถูกใช้ไปแล้ว', 400)
        }
        discounted = (totalPrice * Number(coupon.discount_percent)) / 100;

    }
    const finalPrice = Math.max(0, totalPrice - discounted);

    const shipping_address = `${address.recipient_name} (${address.phone}) ${address.full_address}`;

    for (const items of cart) {
        if (items.stock_quantity < items.quantity) {
            throw new AppError(`สินค้า ${items.name} มีในสต็อกไม่เพียงพอ (เหลือ ${items.stock_quantity} ชิ้น)`, 400);
        }
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const orderId = await orderModel.createOrder(connection, { user_id, coupon_id, shipping_address, total_amount: finalPrice });
        if (!orderId) {
            throw new AppError('ไม่สามารถสร้างorderได้', 400);
        }

        for (const cart_items of cart) {
            const createOrderItems = await orderModel.createOrderItems(connection, {
                order_id: orderId,
                product_id: cart_items.product_id,
                quantity: cart_items.quantity,
                price_at_purchase: cart_items.price
            });

            const reduce_stock = await orderModel.reduce_stock(
                connection,
                cart_items.product_id,
                cart_items.quantity
            );
            if (reduce_stock === 0) {
                throw new AppError('สินค้าไม่เพียงพอ', 400);
            }
        }

        if (coupon_id) {
            const updateStatusCoupon = await couponModel.updateStatusUserCoupon(connection, user_id, coupon_id);
            if (updateStatusCoupon === 0) {
                throw new AppError('คูปองนี้ถูกใช้ไปแล้ว', 400)
            }
        }

        const clearCart = await cartModel.clearCart(connection, user_id);
        if (clearCart === 0) {
            throw new AppError('ไม่สามารถล้างตะกร้าได้', 400);
        }

        await connection.commit();
        return {
            order_id: orderId,
            total_price: totalPrice,
            discount_amount: discounted, // 4. ใช้ชื่อตัวแปรให้ตรงกับด้านบน
            total_amount: finalPrice,
            status: 'PENDING_PAYMENT'
        };
    } catch (error) {
        await connection.rollback();
        throw error
    } finally {
        connection.release();
    }
}

const getAllOrders = async (user_id) => {
    const rows = await orderModel.getAllOrders(user_id);
    const orders = [];
    let existingOrder;
    
    for (const row of rows) {
        existingOrder = orders.find((o) => row.order_id === o.order_id);
        if (!existingOrder) {
            let = existingOrder = {
                order_id: row.order_id,
                total_amount: row.total_amount,
                status: row.status,
                items: []
            }
            orders.push(existingOrder);
        }

        existingOrder.items.push({
            product_id: row.product_id,
            name: row.name,
            image_url: row.image_url,
            quantity: row.quantity,
            price_at_purchase: row.price_at_purchase
        })
    }
    return orders;
};


const getOrderById = async (user_id, order_id) => {
    const result = await orderModel.getOrderById(user_id, order_id);
    if (result.length === 0) {
        throw new AppError('ไม่สามารถแสดงorder นี้ได้', 400);
    }
    let existingOrder;
    const order = [];
    for (const row of result) {
        if (order.length === 0) {
            existingOrder = {
                order_id: row.order_id,
                total_amount: row.total_amount,
                status: row.status,
                coupon: row.coupon_id,
                items: []
            }
            order.push(existingOrder);
        }
        existingOrder.items.push({
            product_id: row.product_id,
            name: row.name,
            image_url: row.image_url,
            quantity: row.quantity,
            price_at_purchase: row.price_at_purchase
        })
    }
    return order[0];
}

const cancelOrder = async (user_id, order_id) => {
    const orderData = await getOrderById(user_id, order_id);
    if (!orderData ) {
        throw new AppError('ไม่มีOrderนี้', 400);
    }

    if (orderData.status !== 'PENDING_PAYMENT') {
        throw new AppError('ไม่สามารถยกเลิกออเดอร์ในสถานะนี้ได้', 400);
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const updateStatusOrder = await orderModel.updateStatusOrder(user_id, order_id, connection);
        if (updateStatusOrder === 0) {
            throw new AppError('ไม่สามารถอัพเดทสถานะออเดอร์ได้', 400);
        }

        for (const row of orderData.items) {
            const restockItems = await productModel.restockItems(row.product_id, row.quantity, connection);
            if (restockItems === 0) {
                throw new AppError('ไม่สามารถคืนสต๊อกได้', 400);
            }
        };

        if (orderData.coupon !== null) {
            const refundCoupon = await couponModel.refundCoupon(connection, user_id, orderData.coupon);
            if (refundCoupon === 0) {
                throw new AppError('ไม่สามารถคืนคูปองได้', 400);
            }
        }
        await connection.commit()
    } catch (error) {
        await connection.rollback();
        throw error
    } finally {
        connection.release();
    }
}

const payOrder = async (user_id,order_id) =>{
    const getOrderid = await getOrderById(user_id,order_id);
    if(!getOrderid){
        throw new AppError('ไม่มีorderนี้',400);
    }
    if(getOrderid.status !== "PENDING_PAYMENT"){
        throw new AppError('ออเดอร์จ่ายเงินหรือยกเลิกไปแล้ว',400);
    };

    const updateOrder = await orderModel.payOrder(user_id,order_id);
    if(updateOrder === 0){
        throw new AppError('ไม่สามารถจ่ายเงินได้',400);
    }
    return updateOrder;
}

const orderCompleted = async (user_id) =>{
    const rows = await orderModel.orderCompleted(user_id);

    let existingOrder;
    const orders = [];
    for(const row of rows){
        existingOrder = orders.find((o) => row.order_id === o.order_id);
        if(!existingOrder){
            existingOrder = {
                status : row.status,
                total_amount : row.total_amount,
                order_id : row.order_id,
                items : []
            }
            orders.push(existingOrder);
        }
        existingOrder.items.push({
            name : row.name,
            quantity : row.quantity,
            price_at_purchase : row.price_at_purchase,
            image_url: row.image_url        
        })
    }
    return orders;
}

const orderCancelled = async (user_id) =>{
    const rows = await orderModel.orderCancelled(user_id);

    let existingOrder;
    const orders = [];
    for(const row of rows){
        existingOrder = orders.find((o) => row.order_id === o.order_id);
        if(!existingOrder){
            existingOrder = {
                status : row.status,
                total_amount : row.total_amount,
                order_id : row.order_id,
                items : []
            }
            orders.push(existingOrder);
        }
        existingOrder.items.push({
            name : row.name,
            quantity : row.quantity,
            price_at_purchase : row.price_at_purchase,
            image_url: row.image_url
        })
    }
    return orders;
}

module.exports = { 
    createOrder,
    getAllOrders,
    getOrderById,
    cancelOrder,
    payOrder,
    orderCompleted,
    orderCancelled
};