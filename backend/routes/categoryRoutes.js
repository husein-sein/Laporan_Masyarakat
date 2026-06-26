import { Router } from 'express';
import { getAllCategories, createCategory } from '../controllers/categoryController.js';
import verifyToken from '../middleware/verifyToken.js';
import roleMiddleware from '../middleware/roleMiddleware.js';

const router = Router();

// GET  /api/categories - public
router.get('/', getAllCategories);

// POST /api/categories - admin & superadmin only
router.post('/', verifyToken, roleMiddleware('admin', 'superadmin'), createCategory);

export default router;
