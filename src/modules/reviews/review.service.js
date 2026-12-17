import prisma from '../../lib/prisma.js'

export const getReviewsByProductId = async ({productId, cursor, limit}) => {
    const product = await prisma.product.findUnique({
        where: { id: productId },
        select: { id: true },
    });

    if(!product) {
        const error = new Error('Product not found');
        error.status = 404;
        throw error;
    }

    const rows = await prisma.review.findMany({
        where: { productId },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: limit + 1, //ambil 1 ekstra untuk cek masih ada data atau tidak
        ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    });

    const hasMore = rows.length > limit;
    const reviews = hasMore ? rows.slice(0, limit) : rows;

    return {
        data: reviews.map((review) => ({
            id: review.id,
            rating: review.rating,
            comment: review.comment ?? '',
            createdAt: review.createdAt,
        })),
        pagination: {
            nextCursor: hasMore ? reviews[reviews.length - 1].id : null,
            hasMore,
        },
    };
};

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
      data: {
        ratingAvg: ratingAvg ?? 0,
        reviewCount: agg._count,
      },
    })

    return {
      review,
      updatedSummary: {
        reviewCount: agg._count,
        ratingAvg,
      },
    };
  });
}
