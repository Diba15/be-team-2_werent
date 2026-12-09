import { Router } from 'express';
import reviewRoutes from '../modules/reviews/review.route.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Werent API' });
});

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/api/products/:id/reviews', reviewRoutes);

export default router;
