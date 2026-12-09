import { Router } from 'express';
import * as reviewController from './review.controller.js';

const router = Router({ mergeParams: true });

router.post('/', reviewController.createReview);

export default router;
