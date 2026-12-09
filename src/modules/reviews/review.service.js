import prisma from '../../lib/prisma.js';

/**
 * Create a review and write-through update the cached aggregate
 * (rating_avg, review_count) on the parent product. Both operations
 * run in one transaction so cache can never drift from source.
 */
export async function createReview(productId, { rating, comment }) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!product) {
      const err = new Error('Produk tidak ditemukan!');
      err.status = 404;
      throw err;
    }

    const review = await tx.review.create({
      data: { productId, rating, comment: comment ?? null },
    });

    const agg = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: true,
    });

    const avg = agg._avg.rating;
    const ratingAvg = avg === null ? null : Math.round(Number(avg) * 10) / 10;

    await tx.product.update({
      where: { id: productId },
      data: { ratingAvg, reviewCount: agg._count },
    });

    return review;
  });
}
