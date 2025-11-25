import axios from 'axios';

console.log('[API] API service loading...');

const API_BASE_URL = 'http://localhost:5000/api/v1';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    console.log('[API] Request:', config.method.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    console.log('[API] Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('[API] Response error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

/**
 * Register new user
 * @param {Object} userData - { username, password, publicKey, keyAlgorithm }
 * @returns {Promise<Object>}
 */
export async function registerUser(userData) {
  console.log('[API] Registering user:', userData.username);
  try {
    const response = await apiClient.post('/auth/register', userData);
    console.log('[API] User registered successfully');
    return response.data;
  } catch (error) {
    console.error('[API] Registration failed:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Login user
 * @param {Object} credentials - { username, password }
 * @returns {Promise<Object>}
 */
export async function loginUser(credentials) {
  console.log('[API] Logging in user:', credentials.username);
  try {
    const response = await apiClient.post('/auth/login', credentials);
    console.log('[API] User logged in successfully');
    return response.data;
  } catch (error) {
    console.error('[API] Login failed:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Get user's public key
 * @param {string} username
 * @returns {Promise<Object>}
 */
export async function getUserPublicKey(username) {
  console.log('[API] Fetching public key for:', username);
  try {
    const response = await apiClient.get(`/auth/public-key/${username}`);
    console.log('[API] Public key retrieved successfully');
    return response.data;
  } catch (error) {
    console.error('[API] Failed to get public key:', error.response?.data || error.message);
    throw error;
  }
}

console.log('[API] API service loaded');

export default apiClient;
