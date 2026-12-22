const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const AppError = require('../utils/AppError');
const tokenService = require('./tokenService');
const tokenModel = require('../models/tokenModel');
const jwt = require('jsonwebtoken');
const {JWT_SECRET,REFRESH_TOKEN_SECRET} = require('../config/env');

const register = async (email, username, password) => {
    const check_username = await userModel.getByUsername(username);
    if (check_username) {
        throw new AppError('มีusernameนี้ในระบบแล้ว', 409);
    }
    const hashpassword = await bcrypt.hash(password, 10);

    const save = await userModel.createUser(email, username, hashpassword);
    if (!save) {
        throw new AppError('ไม่สามารถสมัครสมาชิกได้', 400);
    }
    return {
        id: save,
        email,
        username
    };
}

const login = async (username,password) =>{
    const user = await userModel.getByUsername(username);
    if(!user){
        throw new AppError('ไม่มีusernameนี้',402)
    }
    const check_password = await bcrypt.compare(password,user.password_hash);
    if(!check_password){
        throw new AppError('รหัสไม่ถูกต้อง',401);
    }
    const accesstoken = tokenService.create_accesstoken(user);
    const refresh_token = tokenService.create_refreshtoken(user);
    const add_refreshtoken = await tokenModel.saveRefreshToken(user.id,refresh_token);
    
    return {accesstoken,refresh_token}
}

const logout = async (refresh_token) =>{
    const delte_refreshtoken = await tokenModel.deleteRefreshToken(refresh_token);
    if(!delte_refreshtoken){
        throw new AppError('ไม่สามารถล็อคเอาท์ได้',400);
    }
    return true;
}

const refreshToken = async (refreshtoken) =>{
    let user
    try{
       user = jwt.verify(refreshtoken,REFRESH_TOKEN_SECRET);
    }catch(error){
        throw new AppError('refresh_tokenไม่ถูกต้อง',401);
    }

    const refresh_token = await tokenModel.getRefreshToken(refreshtoken,user.id);
    if(!refresh_token){
        throw new AppError('ไม่มีrefreshtoken',400);
    }

    const access_token = jwt.sign({id:user.id,role:user.role,username:user.username},JWT_SECRET,{expiresIn:'1h'});
    return access_token;
}

module.exports = { register,login,logout,refreshToken }