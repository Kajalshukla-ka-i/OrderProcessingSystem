const express = require('express');
const router = express.Router();

const orderController = require('../controllers/order.controller');
const {
  validateCreateOrder,
  validateUpdateOrder,
  validateStatusUpdate,
} = require('../middleware/validateOrder');

router.post('/', validateCreateOrder, orderController.createOrder);
router.get('/', orderController.getOrders);
router.get('/:orderId', orderController.getOrderById);
router.put('/:orderId', validateUpdateOrder, orderController.updateOrder);
router.patch('/:orderId/status', validateStatusUpdate, orderController.updateOrderStatus);
router.delete('/:orderId', orderController.deleteOrder);

module.exports = router;
