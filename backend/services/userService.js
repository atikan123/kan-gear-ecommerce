const userModel = require("../models/userModel");
const bcrypt = require("bcrypt");
const AppError = require("../utils/AppError");
const cloudinary = require("../config/cloudinary");

const getUserById = async (user_id) => {
  const result = await userModel.getUserById(user_id);
  return result;
};

const updateProfile = async (user_id, { email, username, password }) => {
  if (email) {
    const user = await userModel.getUserData(user_id);
    if (!user) {
      throw new AppError("ไม่มีอะไรส่งมา", 400);
    }

    if (!password) {
      throw new AppError("ไม่มีรหัสส่งมา", 400);
    }

    const check_password = await bcrypt.compare(password, user.password_hash);
    if (!check_password) {
      throw new AppError("รหัสไม่ถูกต้อง", 400);
    }
    const result = await userModel.updateProfile(user_id, { email, username });
    return result;
  }

  if (username) {
    const result = await userModel.updateProfile(user_id, { email, username });
    return result;
  }
};

const updateAvatar = async (user_id, file) => {
  if (!file) {
    throw new AppError("กรุณาเลือกไฟล์รูปภาพ", 400);
  }

  const base64Image = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  const uploadResult = await cloudinary.uploader.upload(base64Image, {
    folder: "avatars",
  });

  await userModel.updateAvatar(user_id, uploadResult.secure_url);
  return uploadResult.secure_url;
};

const changePassword = async (
  user_id,
  { password, newpassword, confirm_password }
) => {
  if (newpassword !== confirm_password) {
    throw new AppError("รหัสไม่ตรงกัน", 400);
  }
  const user = await userModel.getUserData(user_id);

  const checkpassword = await bcrypt.compare(password, user.password_hash);
  if (!checkpassword) {
    throw new AppError("รหัสเก่าไม่ถูกต้อง", 400);
  }
  const hash_password = await bcrypt.hash(newpassword, 10);
  const changePassword = await userModel.changePassword(hash_password, user_id);
  if (!changePassword) {
    throw new AppError("ไม่สามารถเปลี่ยนรหัสผ่านได้", 400);
  }
  return changePassword;
};

const deleteAccount = async (user_id, password) => {
  const user = await userModel.getUserData(user_id);
  if (user_id !== user.id) {
    throw new AppError("ผู้ใช้คนละคนกันนี่หว่า", 400);
  }
  const checkpassword = await bcrypt.compare(password, user.password_hash);
  if (!checkpassword) {
    throw new AppError("รหัสไม่ถูกต้อง", 400);
  }
  const result = await userModel.deleteAccount(user_id);
  if (!result) {
    throw new AppError("ไม่สามารถลบบัญชีนี้ได้", 400);
  }
  return result;
};

module.exports = {
  getUserById,
  updateProfile,
  updateAvatar,
  changePassword,
  deleteAccount,
};
