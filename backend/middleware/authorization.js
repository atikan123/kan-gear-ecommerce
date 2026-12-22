const AppError = require("../utils/AppError");

const authorization = (...allowedRoles) =>{
    return (req,res,next) =>{
        const user = req.user;
        if(!user || !user.role){
            throw new AppError('สิทธิ์ไม่ถึง/หรือยังไม่ได้ล็อกอิน',400)
        }
        const result = allowedRoles.includes(user.role)
        if(!result){
            throw new AppError('ไม่มีสิทธิ๋เข้าถึง',403);
        }
        next();
    }
}

module.exports = authorization;