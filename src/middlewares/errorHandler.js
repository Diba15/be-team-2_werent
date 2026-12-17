import { sendError } from '../utils/response.js';

export const notFoundHandler = (req, res) => {
  return sendError(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.type === 'entity.parse.failed') {
    return sendError(res, 'Invalid JSON payload', 400);
  }

  if (err.code === 'P2025') {
    return sendError(res, 'Record not found', 404);
  }

  if (err.code === 'P2002') {
    return sendError(res, 'Duplicate record', 409);
  }

  if (err.code === 'P2003') {
    return sendError(res, 'Invalid reference ID', 400);
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return sendError(res, message, statusCode, err.errors);
};
