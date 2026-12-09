export const sendSuccess = (
  res,
  data = null,
  message = 'Success',
  statusCode = 200,
  extra = {}
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...extra,
  });
};

export const sendError = (
  res,
  message = 'Internal Server Error',
  statusCode = 500,
  errors = undefined
) => {
  const payload = {
    success: false,
    message,
  };

  if (errors !== undefined) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};
