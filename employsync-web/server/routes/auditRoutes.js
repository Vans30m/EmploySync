import express from 'express';
import { getAuditLogs } from '../controllers/auditController.js';
import { protect, protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, protectAdmin);

router.get('/', getAuditLogs);

export default router;

