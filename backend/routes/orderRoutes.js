const {Router} = require('express');
const orderController = require('../controllers/orderController');
const authentication = require('../middleware/authentication');

const router = Router();

router.post('/',authentication,orderController.createOrder);
router.get('/',authentication,orderController.getAllOrders);
router.get('/completed',authentication,orderController.orderCompleted);
router.get('/cancelled',authentication,orderController.orderCancelled);
router.get('/:id',authentication,orderController.getOrderById);
router.patch('/:id/cancel',authentication,orderController.cancelOrder);
router.patch('/:id/pay',authentication,orderController.payOrder);

module.exports = router;