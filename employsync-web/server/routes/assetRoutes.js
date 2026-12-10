import express from 'express';
import {
  getAssets,
  createAsset,
  returnAsset,
  deleteAsset,
} from '../controllers/assetController.js';
import { protect, protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getAssets);
router.post('/', protectAdmin, createAsset);
router.patch('/:id/return', protectAdmin, returnAsset);
router.delete('/:id', protectAdmin, deleteAsset);

export default router;

