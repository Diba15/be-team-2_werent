import * as reviewService from '../../modules/reviews/review.service.js';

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