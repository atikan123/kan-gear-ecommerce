const categoryService = require('../services/categoryService');

const getAllCategory = async (req,res,next) =>{
    try{
        const result = await categoryService.getAllCategory();

        res.status(200).json(result);
    }catch{
        next(error);
    }
}

module.exports = {getAllCategory}