const ApiError = require('../utils/ApiError');
const { VALID_STATUSES } = require('../models/order.model');

function validateCreateOrder(req, res, next) {
  const { order_id, sku, qty, amount } = req.body;
  const errors = [];

  if (!order_id || typeof order_id !== 'string') errors.push('order_id is required and must be a string');
  if (!sku || typeof sku !== 'string') errors.push('sku is required and must be a string');
  if (qty === undefined || !Number.isInteger(qty) || qty <= 0) errors.push('qty is required and must be a positive integer');
  if (amount === undefined || typeof amount !== 'number' || amount < 0) errors.push('amount is required and must be a non-negative number');

  if (errors.length) {
    return next(new ApiError(400, 'Validation failed', errors));
  }
  next();
}

function validateUpdateOrder(req, res, next) {
  const { sku, qty, amount } = req.body;
  const errors = [];

  if (sku !== undefined && typeof sku !== 'string') errors.push('sku must be a string');
  if (qty !== undefined && (!Number.isInteger(qty) || qty <= 0)) errors.push('qty must be a positive integer');
  if (amount !== undefined && (typeof amount !== 'number' || amount < 0)) errors.push('amount must be a non-negative number');

  if (sku === undefined && qty === undefined && amount === undefined) {
    errors.push('At least one of sku, qty, amount must be provided');
  }

  if (errors.length) {
    return next(new ApiError(400, 'Validation failed', errors));
  }
  next();
}

function validateStatusUpdate(req, res, next) {
  const { status } = req.body;
  if (!status || !VALID_STATUSES.includes(status)) {
    return next(new ApiError(400, 'Validation failed', [
      `status is required and must be one of: ${VALID_STATUSES.join(', ')}`,
    ]));
  }
  next();
}

module.exports = { validateCreateOrder, validateUpdateOrder, validateStatusUpdate };
