// src/services/api.js
const BASE_URL = 'http://localhost:3000';

const getToken = () => localStorage.getItem('token');

const getUser = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined') return null;
    return JSON.parse(userStr);
  } catch (e) {
    console.warn("Data user di localStorage rusak, dibersihkan.");
    localStorage.removeItem('user');
    return null;
  }
};

const fetchAPI = async (endpoint, options = {}) => {
  const token = getToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    },
    ...options
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const contentType = response.headers.get('content-type');
    
    // Jika response bukan JSON (misal error HTML 404/500)
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('❌ Response bukan JSON:', text.substring(0, 300));
      throw new Error(`Server error (${response.status}). Cek terminal backend.`);
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      // Log more details for debugging
      console.error('API Error Details:', {
        status: response.status,
        message: data.message,
        errors: data.errors,
        fullData: data
      });
      
      // Handle 401 Unauthorized - clear auth and redirect to login
      if (response.status === 401) {
        console.warn('🔒 Token tidak valid atau expired. Redirect ke login...');
        logout();
        window.location.href = '/login';
        throw new Error('Sesi Anda telah berakhir. Silakan login kembali.');
      }
      
      // Use data.data if available (the actual error message from backend)
      const errorMessage = data.data || data.message || `Error ${response.status}`;
      throw new Error(errorMessage);
    }
    
    return data;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      throw new Error('Tidak bisa terhubung ke backend. Pastikan server running di port 3000.');
    }
    console.error('API Error:', error);
    throw error;
  }
};

export const getAPI = (endpoint) => fetchAPI(endpoint, { method: 'GET' });
export const postAPI = (endpoint, body) => fetchAPI(endpoint, { method: 'POST', body: JSON.stringify(body) });
export const putAPI = (endpoint, body) => fetchAPI(endpoint, { method: 'PUT', body: JSON.stringify(body) });
export const deleteAPI = (endpoint) => fetchAPI(endpoint, { method: 'DELETE' });

export const postFormData = async (endpoint, formData, method = 'POST') => {
  const token = getToken();
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method,
      headers: { ...(token && { 'Authorization': `Bearer ${token}` }) },
      body: formData
    });
    
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error(`Server error (${response.status})`);
    }
    
    const data = await response.json();
    if (!response.ok) {
      console.error('FormData API Error:', { status: response.status, data });
      console.error('Full error data.data:', JSON.stringify(data.data));
      // data.data might be an object with validation details
      let errorMessage = 'Request failed';
      if (typeof data.data === 'string') errorMessage = data.data;
      else if (typeof data.message === 'string') errorMessage = data.message;
      else if (typeof data.data === 'object') errorMessage = JSON.stringify(data.data);
      throw new Error(errorMessage);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const login = (email, password) => postAPI('/auth/login', { email, password });
export const register = (name, email, password, role = 'user') => postAPI('/auth/register', { name, email, password, role });

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const setAuth = (token, user) => {
  localStorage.setItem('token', token);
  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('user');
  }
};

export const isAuthenticated = () => !!getToken();
export const isAdmin = () => getUser()?.role === 'admin';

export const fetchProducts = () => getAPI('/products');
export const createProduct = (formData) => postFormData('/products', formData, 'POST');
export const updateProduct = (id, formData) => postFormData(`/products/${id}`, formData, 'PUT');
export const deleteProduct = (id) => deleteAPI(`/products/${id}`);

export const createTransaction = (formData) => postFormData('/transactions', formData);
export const fetchTransactions = () => getAPI('/transactions');
export const fetchMyTransactions = () => getAPI('/transactions/my-orders');

export const verifyTransaction = async (id, status) => {
  return fetchAPI(`/transactions/${id}/verify`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  });
};

export { getToken, getUser };