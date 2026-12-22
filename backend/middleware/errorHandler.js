// const errorHandler = (err,req,res,next) => {
//     const message = err.statusCode ? err.message:'เกิดข้อผิดพลาด';
//     const statusCode = err.statusCode || 500;
//     res.status(statusCode).json({
//         message:message,
//         status:'error'
//     });
// }

// module.exports = errorHandler

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.statusCode ? err.message : 'เกิดข้อผิดพลาด';

  // ดักจับ Error ข้อมูลซ้ำจาก MySQL (Error 1062)
  if (err.errno === 1062 || err.code === 'ER_DUP_ENTRY') {
    statusCode = 409; // 409 Conflict (ข้อมูลขัดแย้ง/ซ้ำ)
    
    // เช็กเพิ่มได้ด้วยว่าซ้ำที่คอลัมน์ไหน (Optional)
    if (err.sqlMessage && err.sqlMessage.includes('username')) {
      message = 'ชื่อผู้ใช้งานนี้ถูกใช้แล้ว กรุณาใช้ชื่ออื่น';
    } else {
      message = 'ข้อมูลนี้มีอยู่ในระบบแล้ว';
    }
  }
  console.error('SERVER ERROR:', err);
  res.status(statusCode).json({
    status: 'error',
    message: message,
  });
};

module.exports = errorHandler;
