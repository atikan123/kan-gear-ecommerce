const productController = require("../controllers/productController");
const {Router} = require('express');
const authorization = require("../middleware/authorization");
const authentication = require("../middleware/authentication");
const router = Router()

router.get('/',productController.getallProduct);
router.get('/:id',productController.getProductById);
router.post('/',authentication,authorization('ADMIN'),productController.crateProduct);
router.delete('/:id',authentication,authorization('ADMIN'),productController.deleteProduct)
router.patch('/:id',authentication,authorization('ADMIN'),productController.updateProduct);


module.exports = router;