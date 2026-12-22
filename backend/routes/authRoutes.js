const {Router} = require('express');
const authController = require('../controllers/authController');
const authentication = require('../middleware/authentication');
const router = Router();

router.post('/register',authController.register);
router.post('/login',authController.login);
router.post('/logout',authController.logout);
router.post('/refreshtoken',authController.refreshToken)

module.exports = router