import prisma from '../../lib/prisma.js';

function roundOneDecimal(value) {
  const num = Number(value);
  if (Number.isNaN(num)) {
    return null;
  }
  return Math.round(num * 10) / 10;
}

/**
 * Mengambil detail produk, ringkasan rating dinamis (via prisma.review.aggregate),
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
      createdAt: true,
    },
  });

  if (!product) {
    const error = new Error('Produk tidak ditemukan');
    error.status = 404;
    throw error;
  }

  const [aggregateResult, fiveStarReviews] = await Promise.all([
    db.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    db.review.findMany({
      where: { productId, rating: 5 },
      select: {
        id: true,
        productId: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
    }),
  ]);

  const reviewCount = aggregateResult._count?.rating ?? 0;
  const ratingAvg =
    reviewCount === 0 || aggregateResult._avg?.rating == null
      ? null
      : roundOneDecimal(aggregateResult._avg.rating);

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

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Mengambil maksimal 3 review dengan rating 5 secara acak untuk suatu produk.
 * Mengembalikan array kosong jika belum ada review rating 5.
 */
export async function getTopReviews({ productId, limit = 3 }, db = prisma) {
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true },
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

  if (fiveStarReviews.length === 0) {
    return [];
  }

  return shuffleArray(fiveStarReviews).slice(0, limit);
}
