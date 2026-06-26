import { Router } from 'express';
import { register, login, getMe, verifyOtp, googleLogin } from '../controllers/authController.js';
import verifyToken from '../middleware/verifyToken.js';

const router = Router();

// POST /api/auth/register  → default role: user
router.post('/register', register);

// POST /api/auth/login     → step 1: send OTP
router.post('/login', login);

// POST /api/auth/verify-otp → step 2: verify OTP
router.post('/verify-otp', verifyOtp);

// POST /api/auth/google-login
router.post('/google-login', googleLogin);

// GET  /api/auth/me        → cek profil diri sendiri (semua role, harus login)
router.get('/me', verifyToken, getMe);

export default router;
