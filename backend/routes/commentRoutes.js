import { Router } from 'express';
import { getCommentsByLaporan, createComment } from '../controllers/commentController.js';
import verifyToken from '../middleware/verifyToken.js';

const router = Router();

// GET  /api/comments/:laporan_id - public
router.get('/:laporan_id', getCommentsByLaporan);

// POST /api/comments - login required
router.post('/', verifyToken, createComment);

export default router;
