import express from 'express';
import { applyLeave, getLeaves, updateLeaveStatus } from '../controllers/leaveController.js';
import { protect, protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', applyLeave);
router.get('/', getLeaves);
router.patch('/:id', protectAdmin, updateLeaveStatus);

export default router;

