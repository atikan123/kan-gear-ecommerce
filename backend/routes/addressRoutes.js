const {Router} = require('express');
const addressController = require('../controllers/addressController');
const authentication = require('../middleware/authentication');

const router = Router();

router.get('/',authentication,addressController.getAllAddress);
router.patch('/:id',authentication,addressController.updateAddress);
router.post('/',authentication,addressController.createAddress);


module.exports = router;