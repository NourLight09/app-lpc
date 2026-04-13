import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * API Client for Power Club Mobile App
 * Manages all HTTP requests to Strapi backend
 */

// Détection automatique de l'hôte pour faciliter le test local (Browser vs Mobile)
// Sur PC, localhost marche. Sur mobile, il faut l'IP.
const API_URL = 'https://admin.lepowerclub90.com/api';

console.log('[API] Detected base URL:', API_URL);

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error('Error retrieving auth token:', error);
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export default apiClient;
