import * as reviewService from './review.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';

const default_limit = 10;
const max_limit = 50;
const toPositiveInt = (value) => {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 && number <= 2147483647 ? number : null;
};

export const getProductReviews = async (req, res, next) => {
    try {
        const productId = toPositiveInt(req.params.id);
        const { cursor, limit } = req.query;

        const parsedCursor = cursor === undefined ? undefined : toPositiveInt(cursor);
        const parsedLimit = limit === undefined ? default_limit : toPositiveInt(limit);

        if(!productId || parsedCursor === null || !parsedLimit) {
            return res.status(400).json({error: 'Invalid id, cursor, or limit'});
        }

        const result = await reviewService.getReviewsByProductId({
            productId,
            cursor: parsedCursor,
            limit: Math.min(parsedLimit, max_limit),
        });
        res.json(result);
    } catch (error) {
        next(error);
    }
};

const MAX_COMMENT_LENGTH = 2000;

export async function createReview(req, res, next) {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return sendError(res, 'ID produk pada URL tidak valid!', 400);
  }

  const { rating, comment } = req.body ?? {};

  if (rating === undefined || rating === null || rating === '') {
    return sendError(res, 'Rating wajib diisi!', 400);
  }

  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return sendError(res, 'Rating harus berupa angka bulat antara 1 sampai 5!', 400);
  }

  if (comment !== undefined && comment !== null) {
    if (typeof comment !== 'string') {
      return sendError(res, 'Komentar harus berupa teks!', 400);
    }
    if (comment.length > MAX_COMMENT_LENGTH) {
      return sendError(res, `Komentar maksimal ${MAX_COMMENT_LENGTH} karakter!`, 400);
    }
  }

  try {
    const result = await reviewService.createReview(productId, {
      rating,
      comment: typeof comment === 'string' ? comment.trim() : null,
    });
    return sendSuccess(res, result, 'Review berhasil ditambahkan!', 201);
  } catch (err) {
    next(err);
  }
}
