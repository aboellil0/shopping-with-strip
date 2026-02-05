import { Router } from 'express';
import { productController } from '../controllers/productController';

const router = Router();

// Product routes
router.post('/products', productController.createProduct.bind(productController));
router.get('/products', productController.listProducts.bind(productController));
router.get('/products/:productId', productController.getProductWithPrice.bind(productController));

// Price routes
router.post('/prices', productController.createPrice.bind(productController));
router.get('/prices', productController.listPrices.bind(productController));

export default router;
