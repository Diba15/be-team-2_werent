import { getDbClient } from '../lib/db.js';

function roundOneDecimal(value) {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) {
    return 0;
  }
  return Math.round(num * 10) / 10;
}

function formatTopReview(row) {
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    product_id: row.product_id,
    user_id: row.user_id,
    rating: row.rating,
    fit_feedback: row.fit_feedback ?? null,
    comment: row.comment ?? null,
    created_at: row.created_at,
    user: row.user ?? null,
    media: row.review_media ?? row.media ?? [],
  };
}

/**
 * Mengambil detail produk, ringkasan rating (rating_avg 1 desimal & review_count),
 * serta 1 Top Review yang dipilih secara acak dari review dengan rating 5.
 */
export async function getProductDetail({ productId }, dbClient) {
  const db = dbClient || (await getDbClient());

  const product = await db.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      description: true,
      rental_price_per_day: true,
      image_url: true,
      rating_avg: true,
      review_count: true,
      created_at: true,
    },
  });

  if (!product) {
    const error = new Error('Produk tidak ditemukan');
    error.status = 404;
    throw error;
  }

  const fiveStarReviews = await db.review.findMany({
    where: {
      product_id: productId,
      rating: 5,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatar_url: true,
        },
      },
      review_media: {
        select: {
          id: true,
          media_url: true,
          thumbnail_url: true,
          media_type: true,
        },
      },
    },
  });

  const randomIndex =
    fiveStarReviews.length > 0
      ? Math.floor(Math.random() * fiveStarReviews.length)
      : -1;
  const topReview = randomIndex >= 0 ? formatTopReview(fiveStarReviews[randomIndex]) : null;

  return {
    id: product.id,
    name: product.name,
    description: product.description ?? null,
    rental_price_per_day: Number(product.rental_price_per_day),
    image_url: product.image_url ?? null,
    rating_summary: {
      rating_avg: roundOneDecimal(product.rating_avg),
      review_count: product.review_count ?? 0,
    },
    top_review: topReview,
    created_at: product.created_at,
  };
}
