const categoryModel = require('../models/categoryModel');

const getAllCategory = async () =>{
    const result = await categoryModel.getAllCategory();
    return result;
}

module.exports = {getAllCategory}