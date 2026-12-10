import express from 'express';
import {
  getDocuments,
  uploadDocument,
  getDocumentById,
  deleteDocument,
} from '../controllers/documentController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getDocuments);
router.post('/', uploadDocument);
router.get('/:id', getDocumentById);
router.delete('/:id', deleteDocument);

export default router;

