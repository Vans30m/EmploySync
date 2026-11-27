import express from 'express';
import { createPayslip, getPayslips, getPayslipById } from '../controllers/payslipController.js';
import { protect, protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', protectAdmin, createPayslip);
router.get('/', getPayslips);
router.get('/:id', getPayslipById);

export default router;

