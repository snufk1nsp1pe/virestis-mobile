import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import requireAuth from '../middleware/auth.js';

const router = express.Router();

// Product retrieval stays public (see lab scope).
router.get('/', getProducts);
router.get('/:id', getProductById);

// Creation, modification and deletion require a valid JWT.
router.post('/', requireAuth, createProduct);
router.put('/:id', requireAuth, updateProduct);
router.delete('/:id', requireAuth, deleteProduct);

export default router;
