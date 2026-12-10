import express from 'express';
import {
  getHolidays,
  createHoliday,
  deleteHoliday,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} from '../controllers/companyController.js';
import { protect, protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/holidays', getHolidays);
router.post('/holidays', protectAdmin, createHoliday);
router.delete('/holidays/:id', protectAdmin, deleteHoliday);

router.get('/announcements', getAnnouncements);
router.post('/announcements', protectAdmin, createAnnouncement);
router.delete('/announcements/:id', protectAdmin, deleteAnnouncement);

export default router;

