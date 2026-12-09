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