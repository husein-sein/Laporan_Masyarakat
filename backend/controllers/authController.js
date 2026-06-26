import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/database.js';
import dotenv from 'dotenv';
import { sendOTP } from '../utils/mailer.js';
import { OAuth2Client } from 'google-auth-library';

dotenv.config();

// ─── REGISTER (STEP 1: SEND OTP) ─────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password wajib diisi.',
      });
    }

    // Check email duplicate
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'user']
    );

    const userId = result.insertId;

    // Generate 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

    // Save OTP to DB
    await db.query(
      'UPDATE users SET otp_code = ?, otp_expires = ? WHERE id = ?',
      [otp, expires, userId]
    );

    // Send Email
    const emailSent = await sendOTP(email, otp);

    if (!emailSent) {
      return res.status(200).json({
        success: true,
        requiresOtp: true,
        message: 'Registrasi berhasil, tapi gagal mengirim email. Cek console backend buat kodenya.',
        data: { email },
        debugOtp: otp // Show in response for easy testing if email fails
      });
    }

    return res.status(201).json({
      success: true,
      requiresOtp: true,
      message: 'Registrasi berhasil. Kode verifikasi telah dikirim ke email Anda.',
      data: { email },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
    });
  }
};

// ─── LOGIN (STEP 1: SEND OTP) ────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      });
    }

    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    // Generate 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Save OTP to DB
    await db.query(
      'UPDATE users SET otp_code = ?, otp_expires = ? WHERE id = ?',
      [otp, expires, user.id]
    );

    // Send Email
    const emailSent = await sendOTP(user.email, otp);

    if (!emailSent) {
      return res.status(200).json({
        success: true,
        requiresOtp: true,
        message: 'Login berhasil, tapi gagal mengirim email. Cek console backend buat kodenya.',
        data: { email: user.email },
        debugOtp: otp // Show in response for easy testing if email fails
      });
    }

    return res.status(200).json({
      success: true,
      requiresOtp: true,
      message: 'Kode verifikasi telah dikirim ke email Anda.',
      data: { email: user.email },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
    });
  }
};

// ─── VERIFY OTP (STEP 2: GET TOKEN) ──────────────────────────────────────────
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email dan kode OTP wajib diisi.',
      });
    }

    // Debug: log what we find before the time check
    const [debugUser] = await db.query('SELECT otp_code, otp_expires, NOW() as server_time FROM users WHERE email = ?', [email]);
    console.log('[OTP Debug]', debugUser[0] || 'User not found');
    console.log('[OTP Debug] Submitted OTP:', otp);

    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ? AND otp_code = ?',
      [email, otp]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Kode OTP salah.',
      });
    }

    const user = users[0];

    // Cek kadaluwarsa secara manual (lebih aman dari timezone DB)
    if (new Date() > new Date(user.otp_expires)) {
      return res.status(401).json({
        success: false,
        message: 'Kode OTP sudah kadaluwarsa.',
      });
    }

    // Clear OTP after success
    await db.query('UPDATE users SET otp_code = NULL, otp_expires = NULL WHERE id = ?', [user.id]);

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login berhasil.',
      data: {
        token,
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          role: user.role,
          photo: user.photo,
          cover: user.cover
        },
      },
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan pada server.',
    });
  }
};

// ─── GOOGLE LOGIN ────────────────────────────────────────────────────────────
export const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ success: false, message: 'Google Token tidak ditemukan.' });
    }

    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || "18546106155-rl1esmsm20v1aa16v479ouk6jpk5gchl.apps.googleusercontent.com");
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID || "18546106155-rl1esmsm20v1aa16v479ouk6jpk5gchl.apps.googleusercontent.com",
    });

    const payload = ticket.getPayload();
    const { email, name, picture } = payload;

    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    let user;

    if (users.length === 0) {
      const defaultPassword = await bcrypt.hash(Math.random().toString(36).slice(-8), 10);
      const [result] = await db.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, defaultPassword, 'user']
      );
      user = { id: result.insertId, name, email, role: 'user', photo: picture, cover: null };
    } else {
      user = users[0];
    }

    // Generate 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Save OTP to DB
    await db.query(
      'UPDATE users SET otp_code = ?, otp_expires = ? WHERE id = ?',
      [otp, expires, user.id]
    );

    // Send Email
    const emailSent = await sendOTP(user.email, otp);

    if (!emailSent) {
      return res.status(200).json({
        success: true,
        requiresOtp: true,
        message: 'Login Google berhasil, tapi gagal mengirim email. Cek console backend buat kodenya.',
        data: { email: user.email },
        debugOtp: otp
      });
    }

    return res.status(200).json({
      success: true,
      requiresOtp: true,
      message: 'Kode verifikasi telah dikirim ke email Anda via Google Login.',
      data: { email: user.email },
    });
  } catch (err) {
    console.error('Google Login Error:', err);
    return res.status(500).json({ success: false, message: 'Gagal verifikasi Google Login.' });
  }
};

// ─── GET ME (profile sendiri) ─────────────────────────────────────────────────
export const getMe = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, role, photo, cover, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }
    return res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('getMe error:', err);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server.' });
  }
};
