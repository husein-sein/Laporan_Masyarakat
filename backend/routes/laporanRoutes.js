import { Router } from 'express';
import {
  getAllLaporan,
  getLaporanById,
  createLaporan,
  deleteLaporan,
  updateStatusLaporan,
  updateLaporan,
  likeLaporan,
  getStatistics
} from '../controllers/laporanController.js';
import verifyToken from '../middleware/verifyToken.js';
import roleMiddleware from '../middleware/roleMiddleware.js';
import upload from '../config/multer.js';

const router = Router();

router.get('/stats', verifyToken, roleMiddleware('user', 'admin', 'superadmin'), getStatistics);
router.get('/', getAllLaporan);
router.get('/:id', getLaporanById);
router.post('/', verifyToken, upload.array('images', 5), createLaporan);
router.delete('/:id', verifyToken, deleteLaporan);
router.put('/:id/status', verifyToken, roleMiddleware('admin', 'superadmin'), updateStatusLaporan);
router.put('/:id', verifyToken, upload.array('images', 5), updateLaporan);
router.post('/:id/like', verifyToken, likeLaporan);

export default router;
