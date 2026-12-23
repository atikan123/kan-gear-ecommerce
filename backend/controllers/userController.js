const userService = require("../services/userService");

const getUserById = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const result = await userService.getUserById(user_id);
    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const { email, username, password } = req.body;
    const updateprofile = await userService.updateProfile(user_id, {
      email,
      username,
      password,
    });
    return res.status(200).json({ message: "อัพเดทเสร็จสิ้น" });
  } catch (error) {
    next(error);
  }
};

const updateAvatar = async (req, res, next) => {
  try {
    const user_id = req.user.id;
    const avatar_url = await userService.updateAvatar(user_id, req.file);
    return res
      .status(200)
      .json({ message: "อัปเดตรูปโปรไฟล์เสร็จสิ้น", avatar_url });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { password, newpassword, confirm_password } = req.body;
    const user_id = req.user.id;

    const result = await userService.changePassword(user_id, {
      password,
      newpassword,
      confirm_password,
    });
    return res.status(200).json({ message: "เปลี่ยนรหัสผ่านเสร็จสิ้น" });
  } catch (error) {
    next(error);
  }
};

const deleteAccount = async (req, res, next) => {
  try {
    const { password } = req.body;
    const user_id = req.user.id;
    const result = await userService.deleteAccount(user_id, password);
    return res.status(200).json({ message: "ลบบัญชีนี้เสร็จสิ้น" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserById,
  updateProfile,
  updateAvatar,
  changePassword,
  deleteAccount,
};
