import prisma from '../../lib/prisma.js'

const word_limit = 200;

const buildPreview = (comment) => {
    const text = comment ?? '';
    //tiap match = 1 kata, jadi paragraf asli tidak hilang
    const words = [...text.matchAll(/\S+/g)];

    if(words.length <= word_limit) {
        return { preview: text, isTruncated: false };
    }

    const lastWord = words[word_limit - 1];
    const end = lastWord.index + lastWord[0].length;
    return { preview: `${text.slice(0,end)}...`, isTruncated: true };
};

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
            ...buildPreview(review.comment),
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

    return {
      review,
      updatedSummary: {
        reviewCount: agg._count,
        ratingAvg,
      },
    };
  });
}
