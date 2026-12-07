import { getProductDetail } from '../services/product.service.js';

export async function getProductDetailHandler(req, res) {
  const { productId } = req.validated;
  const result = await getProductDetail({ productId });
  res.status(200).json(result);
}
