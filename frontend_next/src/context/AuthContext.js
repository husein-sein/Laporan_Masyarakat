'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';
import Cookies from 'js-cookie';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = Cookies.get('token');
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data);
    } catch (err) {
      Cookies.remove('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal. Silakan coba lagi.');
      throw err;
    }
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.requiresOtp) {
        return res.data;
      }
      if (res.data.data?.token) {
        Cookies.set('token', res.data.data.token, { expires: 1, path: '/' });
        setUser(res.data.data.user);
      }
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Cek email dan password Anda.');
      throw err;
    }
  };

  const verifyOtp = async (email, otp) => {
    setError(null);
    try {
      const res = await api.post('/auth/verify-otp', { email, otp });
      if (res.data.data?.token) {
        Cookies.set('token', res.data.data.token, { expires: 1, path: '/' });
        setUser(res.data.data.user);
      }
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Kode OTP salah atau kadaluwarsa.');
      throw err;
    }
  };

  const googleLogin = async (idToken) => {
    setError(null);
    try {
      const res = await api.post('/auth/google-login', { idToken });
      if (res.data.requiresOtp) {
        return res.data;
      }
      if (res.data.data?.token) {
        Cookies.set('token', res.data.data.token, { expires: 1, path: '/' });
        setUser(res.data.data.user);
      }
      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Login dengan Google gagal.');
      throw err;
    }
  };

  const logout = () => {
    Cookies.remove('token');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, error, login, googleLogin, logout, fetchUser, verifyOtp, register, setError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
