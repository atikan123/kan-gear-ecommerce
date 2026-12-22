const {Router} = require('express');
const authentication = require('../middleware/authentication');
const userController = require('../controllers/userController');

const router = Router();

router.get('/me',authentication,userController.getUserById);
router.patch('/me',authentication,userController.updateProfile);
router.patch('/me/password',authentication,userController.changePassword);
router.delete('/me',authentication,userController.deleteAccount);


module.exports = router;