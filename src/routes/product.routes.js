import { Router } from 'express';
import { getProductDetailHandler } from '../controllers/product.controller.js';
import { validateProductId } from '../middlewares/validateProductParams.js';

const router = Router();

router.get('/:id', validateProductId, getProductDetailHandler);

export default router;
