const productService = require("../services/productService");

const getallProduct = async (req, res, next) => {
    try {
        const { search, category, sort, page, limit } = req.query;
        const result = await productService.getallProduct({ search, category, sort, page, limit });
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};


const getProductById = async (req,res,next) =>{
    try{
        const id = req.params.id
        const rows = await productService.getProductById(id);
        res.status(200).json(rows);
    }catch(error){
        next(error);
    }
}

const crateProduct = async (req,res,next) =>{
    try{
        const {category_id,name,price,stock_quantity,image_url} = req.body;
        if(!category_id || !name || !price || !stock_quantity || !image_url){
            res.status(400).json({message:'ไม่มี้อมูลส่งมาหรือส่งมาไม่ครบ'})
        }
        const newproduct = await productService.createProduct({category_id,name,price,stock_quantity,image_url});
        res.status(200).json({message:"เพิ่มสินค้าใหม่สำเร็จ"})
    }catch(error){
        next(error);
    }
}

const deleteProduct = async (req,res,next) =>{
    const {id} = req.params;
    try{
        const delete_product = await productService.deleteProduct(id);
        res.status(200).json({message:'ลบสินค้าเสร็จสิ้น'})
    }catch(error){
        next(error);
    }
}

const updateProduct = async (req,res,next) =>{
    try{
        const {category_id,name,price,stock_quantity,image_url} = req.body;
        const id = req.params.id
        const update_product = await productService.updateProduct(id,{category_id,name,price,stock_quantity,image_url});
        res.status(200).json({message:'อัพเดทสินค้าเสร็จสิ้น'})
    }catch(error){
        next(error);
    } 
}

module.exports = {getallProduct,getProductById,crateProduct,deleteProduct,updateProduct}