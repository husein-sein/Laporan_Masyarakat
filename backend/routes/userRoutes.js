import express from 'express';
import { getAllUsers, updateRole, deleteUser, updateProfile } from '../controllers/userController.js';
import verifyToken from '../middleware/verifyToken.js';
import roleMiddleware from '../middleware/roleMiddleware.js';
import upload from '../config/multer.js';

const router = express.Router();

// Untuk semua user
router.put('/profile', verifyToken, upload.fields([
  { name: 'photo', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]), updateProfile);

// Hanya Super Admin yang bisa akses semua ini
router.get('/', verifyToken, roleMiddleware('superadmin'), getAllUsers);
router.put('/:id/role', verifyToken, roleMiddleware('superadmin'), updateRole);
router.delete('/:id', verifyToken, roleMiddleware('superadmin'), deleteUser);

export default router;
