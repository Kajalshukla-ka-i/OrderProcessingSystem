const orderModel = require('../models/order.model');
const { success, failure } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { order_id, sku, qty, amount, fail_at, comp_fail_at } = req.body;

  const result = await orderModel.createOrder({ order_id, sku, qty, amount, fail_at, comp_fail_at });

  if (result.duplicate) {
    // Not an error — this is what makes "re-load the same file" safe.
    return success(res, 200, { order_id, created: false, message: 'Order already exists, skipped' });
  }

  return success(res, 201, { id: result.id, order_id: result.order_id, created: true });
});

// GET /api/orders?page=1&limit=20&status=PLACED
const getOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const status = req.query.status || null;

  if (status && !orderModel.VALID_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid status filter: ${status}`);
  }

  const { rows, pagination } = await orderModel.getOrders({ page, limit, status });
  return success(res, 200, rows, pagination);
});

// GET /api/orders/:orderId
const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderModel.getOrderByOrderId(req.params.orderId);
  if (!order) {
    throw new ApiError(404, `Order ${req.params.orderId} not found`);
  }
  return success(res, 200, order);
});

// PUT /api/orders/:orderId
const updateOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const existing = await orderModel.getOrderByOrderId(orderId);
  if (!existing) {
    throw new ApiError(404, `Order ${orderId} not found`);
  }

  const { sku, qty, amount } = req.body;
  await orderModel.updateOrder(orderId, { sku, qty, amount });

  const updated = await orderModel.getOrderByOrderId(orderId);
  return success(res, 200, updated);
});

// PATCH /api/orders/:orderId/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  const existing = await orderModel.getOrderByOrderId(orderId);
  if (!existing) {
    throw new ApiError(404, `Order ${orderId} not found`);
  }

  await orderModel.updateOrderStatus(orderId, status);
  const updated = await orderModel.getOrderByOrderId(orderId);
  return success(res, 200, updated);
});

// DELETE /api/orders/:orderId
const deleteOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const deleted = await orderModel.deleteOrder(orderId);
  if (!deleted) {
    throw new ApiError(404, `Order ${orderId} not found`);
  }
  return success(res, 200, { order_id: orderId, deleted: true });
});

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
};
