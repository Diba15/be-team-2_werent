import { Router } from 'express';
import {
  getProductDetailHandler,
  getTopReviewsHandler,
} from './product.controller.js';
import { validateProductId } from '../../middlewares/validateProductParams.js';

const router = Router();

router.get('/:id', validateProductId, getProductDetailHandler);
router.get('/:id/top-reviews', validateProductId, getTopReviewsHandler);

export default router;
