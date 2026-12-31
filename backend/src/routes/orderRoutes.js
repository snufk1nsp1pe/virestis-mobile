import express from 'express';
import {
  createOrder,
  deleteMyOrder,
  getMyOrders,
} from '../controllers/orderController.js';
import requireAuth from '../middleware/auth.js';

const router = express.Router();

router.post('/', requireAuth, createOrder);
router.get('/mine', requireAuth, getMyOrders);
router.delete('/:orderId', requireAuth, deleteMyOrder);

export default router;
