import { getProductDetail } from './product.service.js';

export async function getProductDetailHandler(req, res) {
  const { productId } = req.validated;
  const db = req.app?.locals?.prisma;
  const data = await getProductDetail({ productId }, db);

  res.status(200).json({
    success: true,
    message: 'Product detail retrieved successfully',
    data,
  });
}
