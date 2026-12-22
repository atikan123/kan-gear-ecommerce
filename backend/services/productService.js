const productModel = require('../models/productModel');
const AppError = require('../utils/AppError');

const getallProduct = async (filter) => {
    const page = parseInt(filter.page) || 1;
    const limit = parseInt(filter.limit) || 12;
    const offset = (page - 1) * limit; 

    const rows = await productModel.findAll({
        search: filter.search,
        category: filter.category,
        sort: filter.sort,
        limit,
        offset
    });

    const hasMore = rows.length > limit;
    const products = hasMore ? rows.slice(0, limit) : rows;

    return {
        data: products,
        pagination: {
            currentPage: page,
            limit,
            hasMore
        }
    };
};


const getProductById = async(id) =>{
    const rows = await productModel.findId(id)
    if(!rows){
        throw new AppError('ไม่สามารถแสดงสินค้าได้',400)
    }
    return rows
}

const createProduct = async(data) =>{
    const result = await productModel.createProduct(data);
    if(!result){
        throw new AppError('ไม่สามารถแสดงสินค้าได้',400)
    }
    return result
}

const deleteProduct = async (id) =>{
    const result = await productModel.deleteProduct(id);
    return result
}

const updateProduct = async (id,data) => {
    const getAllproduct = await productModel.findId(id)
    const mergedDat = {
        category_id:data.category_id ?? getAllproduct.category_id,
        name:data.name ?? getAllproduct.name,
        price:data.price ?? getAllproduct.price,
        stock_quantity:data.stock_quantity ?? getAllproduct.stock_quantity,
        image_url:data.image_url ?? getAllproduct.image_url
    }
    const update_product = await productModel.updateProduct(id,mergedDat);
}
module.exports = {getallProduct,getProductById,createProduct,deleteProduct,updateProduct}