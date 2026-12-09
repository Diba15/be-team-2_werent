import { Router } from 'express';
import { getProductReviews, createReview } from './review.controller.js';

//mergeParams supaya :id dari parent route bisa dibaca

const router = Router({ mergeParams: true });

router.get('/', getProductReviews);
router.post('/', createReview);

export default router;
