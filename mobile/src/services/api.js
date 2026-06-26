import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Gunakan IP Address komputer anda jika running di emulator/device asli
// IP Komputermu saat ini adalah 192.168.18.13
const API_URL = 'http://192.168.18.13:5000/api'; // Ganti 10.0.2.2 ke IP komputermu agar jalan di HP Asli

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
