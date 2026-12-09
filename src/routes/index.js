import { Router } from 'express';
import productRoutes from '../modules/products/product.route.js';

const router = Router();

router.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Werent API' });
});

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/api/products', productRoutes);

export default router;
