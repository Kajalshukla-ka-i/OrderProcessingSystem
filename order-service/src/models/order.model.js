const { pool } = require('../config/db');

const VALID_STATUSES = [
  'IN_PROGRESS',
  'PLACED',
  'SHIPPED',
  'CANCELLED',
  'NEEDS_ATTENTION',
];


async function createOrder({ order_id, sku, qty, amount, fail_at = null, comp_fail_at = null }) {
  try {
    const [result] = await pool.execute(
      `INSERT INTO orders (order_id, sku, qty, amount, fail_at, comp_fail_at)
       VALUES (:order_id, :sku, :qty, :amount, :fail_at, :comp_fail_at)`,
      { order_id, sku, qty, amount, fail_at, comp_fail_at }
    );
    return { id: result.insertId, order_id, duplicate: false };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return { duplicate: true, order_id };
    }
    throw err;
  }
}

async function getOrders({ page = 1, limit = 20, status = null }) {
  const offset = (page - 1) * limit;

  const whereClause = status ? 'WHERE status = :status' : '';
  const params = status ? { status, limit, offset } : { limit, offset };

  const [rows] = await pool.query(
    `SELECT id, order_id, sku, qty, amount, status, fail_at, comp_fail_at, created_at, updated_at
     FROM orders
     ${whereClause}
     ORDER BY id DESC
     LIMIT :limit OFFSET :offset`,
    params
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM orders ${whereClause}`,
    status ? { status } : {}
  );

  return {
    rows,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getOrderByOrderId(order_id) {
  const [rows] = await pool.execute(
    `SELECT id, order_id, sku, qty, amount, status, fail_at, comp_fail_at, created_at, updated_at
     FROM orders WHERE order_id = :order_id`,
    { order_id }
  );
  return rows[0] || null;
}


async function updateOrder(order_id, fields) {
  const allowed = ['sku', 'qty', 'amount'];
  const keys = Object.keys(fields).filter((k) => allowed.includes(k));

  if (keys.length === 0) return null;

  const setClause = keys.map((k) => `${k} = :${k}`).join(', ');
  const params = { ...fields, order_id };

  const [result] = await pool.execute(
    `UPDATE orders SET ${setClause} WHERE order_id = :order_id`,
    params
  );
  return result.affectedRows > 0;
}

async function updateOrderStatus(order_id, status) {
  if (!VALID_STATUSES.includes(status)) {
    throw new Error(`Invalid status: ${status}`);
  }
  const [result] = await pool.execute(
    `UPDATE orders SET status = :status WHERE order_id = :order_id`,
    { status, order_id }
  );
  return result.affectedRows > 0;
}

async function deleteOrder(order_id) {
  const [result] = await pool.execute(
    `DELETE FROM orders WHERE order_id = :order_id`,
    { order_id }
  );
  return result.affectedRows > 0;
}

module.exports = {
  VALID_STATUSES,
  createOrder,
  getOrders,
  getOrderByOrderId,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
};
