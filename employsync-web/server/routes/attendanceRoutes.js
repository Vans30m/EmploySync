import express from 'express';
import { clockInOut, getAttendance } from '../controllers/attendanceController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', clockInOut);
router.get('/', getAttendance);

export default router;

