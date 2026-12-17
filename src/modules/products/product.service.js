import prisma from '../../lib/prisma.js';

function roundOneDecimal(value) {
  const num = Number(value);
  if (Number.isNaN(num)) {
    return null;
  }
  return Math.round(num * 10) / 10;
}

/**
 * Mengambil detail produk, ringkasan rating (dari kolom cache ratingAvg & reviewCount),
 * serta 1 Top Review yang dipilih secara acak dari review dengan rating 5.
 */
export async function getProductDetail({ productId }, db = prisma) {
  const product = await db.product.findUnique({
    where: { id: productId },
    select: {
      id: true,
      name: true,
      description: true,
      rentalPricePerDay: true,
      ratingAvg: true,
      reviewCount: true,
      createdAt: true,
    },
  });

  if (!product) {
    const error = new Error('Produk tidak ditemukan');
    error.status = 404;
    throw error;
  }

  const fiveStarReviews = await db.review.findMany({
    where: { productId, rating: 5 },
    select: {
      id: true,
      productId: true,
      rating: true,
      comment: true,
      createdAt: true,
    },
  });

  const reviewCount = product.reviewCount ?? 0;
  const ratingAvg =
    reviewCount === 0 ? null : roundOneDecimal(product.ratingAvg);

  const randomIndex =
    fiveStarReviews.length > 0
      ? Math.floor(Math.random() * fiveStarReviews.length)
      : -1;
  const topReview = randomIndex >= 0 ? fiveStarReviews[randomIndex] : null;

  return {
    id: product.id,
    name: product.name,
    description: product.description ?? null,
    rentalPricePerDay: Number(product.rentalPricePerDay),
    ratingAvg,
    reviewCount,
    topReview,
    createdAt: product.createdAt,
  };
}
