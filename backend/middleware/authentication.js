const jwt = require('jsonwebtoken');
const {JWT_SECRET} = require("../config/env");
const jwt_secret = JWT_SECRET;

const authentication = (req,res,next) =>{
    const token1 = req.headers['authorization'];
    const token2 = token1 && token1.split(" ")[1];
    if(!token2){
        return res.status(401).json({message:"ไม่มีtoken"})
    }
    jwt.verify(token2,jwt_secret,(err,user) =>{
        if(err){
            return res.status(403).json({message:'ไม่มีสิทเข้าถึง'});
        }
        req.user = user;
        next();
    })   
}
// const jwt = require("jsonwebtoken");
// const { JWT_SECRET } = require("../config/env");

// const authentication = (req, res, next) => {
//   const authHeader = req.headers["authorization"];
  
//   // เช็กว่ามี Header และขึ้นต้นด้วย "Bearer " หรือไม่
//   const token = authHeader && authHeader.startsWith("Bearer ") 
//     ? authHeader.split(" ")[1] 
//     : null;

//   if (!token) {
//     return res.status(401).json({ message: "กรุณาเข้าสู่ระบบ (ไม่มี Token)" });
//   }

//   jwt.verify(token, JWT_SECRET, (err, user) => {
//     if (err) {
//       return res.status(403).json({ message: "Token ไม่ถูกต้องหรือหมดอายุ" });
//     }
//     req.user = user; // ส่งข้อมูล user (เช่น user.id) ไปให้ Controller ใช้ต่อ
//     next();
//   });
// };

// module.exports = authentication;

module.exports = authentication;