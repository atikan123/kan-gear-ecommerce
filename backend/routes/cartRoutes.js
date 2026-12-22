const {Router} = require('express');
const cartController = require('../controllers/cartController');
const authentication = require('../middleware/authentication');
const router = Router();

router.post('/items',authentication,cartController.addCartItems);
router.get('/',authentication,cartController.getAllCart);
router.patch('/:id',authentication,cartController.updateQuantity);

module.exports = router;