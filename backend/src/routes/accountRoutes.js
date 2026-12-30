import express from 'express';
import {
  changePassword,
  deleteAccount,
} from '../controllers/accountController.js';
import requireAuth from '../middleware/auth.js';

const router = express.Router();

router.put('/password', requireAuth, changePassword);
router.delete('/', requireAuth, deleteAccount);

export default router;
