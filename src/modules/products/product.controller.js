import { getProductDetail, getTopReviews } from './product.service.js';
import { sendSuccess } from '../../utils/response.js';

export async function getProductDetailHandler(req, res) {
  const { productId } = req.validated;
  const db = req.app?.locals?.prisma;
  const data = await getProductDetail({ productId }, db);

  return sendSuccess(res, data, 'Product detail retrieved successfully', 200);
}

export async function getTopReviewsHandler(req, res) {
  const { productId } = req.validated;
  const db = req.app?.locals?.prisma;
  const topReviews = await getTopReviews({ productId }, db);

  if (topReviews.length === 0) {
    return res.status(200).json({
      success: false,
      message: 'Belum ada review rating 5 untuk produk ini',
      data: false,
    });
  }

  return sendSuccess(res, topReviews, 'Top reviews retrieved successfully', 200);
}
