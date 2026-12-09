import { Router } from 'express';
import { getProductReviews } from './review.controller.js';

//mergeParams supaya :id dari parent route bisa dibaca

const router = Router({ mergeParams: true });

router.get('/', getProductReviews);

export default router;