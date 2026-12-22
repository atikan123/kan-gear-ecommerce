const jwt = require('jsonwebtoken');
const {JWT_SECRET,REFRESH_TOKEN_SECRET} = require('../config/env');
const AppError = require('../utils/AppError');

const create_accesstoken = (user) =>{
    const access_token = jwt.sign({id:user.id,role:user.role,username:user.username},JWT_SECRET,{expiresIn:'1h'});
    return access_token
}

const create_refreshtoken = (user) =>{
    const refresh_token = jwt.sign({id:user.id,role:user.role,username:user.username},REFRESH_TOKEN_SECRET,{expiresIn:'7d'});
    return refresh_token
}


module.exports = {create_accesstoken,create_refreshtoken}