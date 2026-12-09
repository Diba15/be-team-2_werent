import * as reviewService from './review.service.js';

const MAX_COMMENT_LENGTH = 2000;

export async function createReview(req, res, next) {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'ID produk pada URL tidak valid!' });
  }

  const { rating, comment } = req.body ?? {};

  if (rating === undefined || rating === null || rating === '') {
    return res.status(400).json({ error: 'Rating wajib diisi!' });
  }

  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating harus berupa angka bulat antara 1 sampai 5!' });
  }

  if (comment !== undefined && comment !== null) {
    if (typeof comment !== 'string') {
      return res.status(400).json({ error: 'Komentar harus berupa teks!' });
    }
    if (comment.length > MAX_COMMENT_LENGTH) {
      return res.status(400).json({ error: `Komentar maksimal ${MAX_COMMENT_LENGTH} karakter!` });
    }
  }

  try {
    const review = await reviewService.createReview(productId, {
      rating,
      comment: typeof comment === 'string' ? comment.trim() : null,
    });
    return res.status(201).json(review);
  } catch (err) {
    next(err);
  }
}
