const authService = require('../services/authService');
const AppError = require('../utils/AppError');


const register = async (req, res, next) => {
    const { email, username, password } = req.body;
    if (!email || !username || !password) {
        return res.status(400).json({ message: 'ไม่มีข้อมูลส่งมา' })
    }
    try {
        const newUser = await authService.register(email, username, password);
        return res.status(200).json({ message: 'สมัครสมาชิกเสร็จสิ้น' })
    } catch (error) {
        next(error);
    }
}

const login = async (req, res, next) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'เนื้อหาของคำขอขาดหายหรือว่งเปล่า' })
    }
    try {
        const {accesstoken,refresh_token} = await authService.login(username, password);
        return res.status(200).json({ message: 'เข้าสู่ระบบเสร็จสิ้น',accesstoken,refresh_token })
    } catch (error) {
        next(error);
    }
}

const logout = async (req, res, next) => {
    const { refresh_token } = req.body
    if (!refresh_token) {
        return res.status(400).json({ message: 'ไม่มีtokenส่งมาอะ' })
    }
    try {
        const log = await authService.logout(refresh_token)
        res.status(200).json({ message: 'ล็อคเอาท์เสร็จสิ้น' })
    } catch (error) {
        next(error)
    }
}

const refreshToken = async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            throw new AppError('กรุณาส่ง refreshToken', 400);
        }
        const accessToken = await authService.refreshToken(refreshToken);
        res.status(200).json({ accessToken })
    } catch (error) {
        next(error)
    }
};


module.exports = { register, login, logout, refreshToken }