import express from 'express';
import {
  createPayslip,
  bulkCreatePayslips,
  getPayslips,
  getPayslipById,
} from '../controllers/payslipController.js';
import { protect, protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', protectAdmin, createPayslip);
router.post('/bulk', protectAdmin, bulkCreatePayslips);
router.get('/', getPayslips);
router.get('/:id', getPayslipById);

export default router;

