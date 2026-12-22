const {Router} = require('express');
const couponController = require('../controllers/couponController');
const authentication = require('../middleware/authentication');

const router = Router();

router.get('/',couponController.getAllCoupons);
router.get('/me',authentication,couponController.getAllUserCoupons);
router.post('/:id/claim',authentication,couponController.collectCoupons);




module.exports = router