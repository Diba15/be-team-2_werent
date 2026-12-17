function parsePositiveInt(value) {
  const str = String(value).trim();
  if (!/^[1-9]\d*$/.test(str)) {
    return null;
  }
  return Number(str);
}

/**
 * Middleware ("decorator") untuk memvalidasi parameter :id produk.
 */
export function validateProductId(req, _res, next) {
  const productId = parsePositiveInt(req.params.id);
  if (productId === null) {
    const error = new Error('Parameter product id harus berupa angka bulat positif');
    error.status = 400;
    return next(error);
  }

  req.validated = { ...req.validated, productId };
  return next();
}
