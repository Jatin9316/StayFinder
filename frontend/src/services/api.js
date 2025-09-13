import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Only redirect if not already on login/register pages
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (username, password) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    return api.post('/api/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  },

  register: (userData) => api.post('/api/auth/register', userData),
  
  getCurrentUser: () => api.get('/api/users/me'),
};

// Listings API
export const listingsAPI = {
  getListings: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== '') {
        searchParams.append(key, params[key]);
      }
    });
    return api.get(`/api/listings?${searchParams}`);
  },
  
  getListing: (id) => api.get(`/api/listings/${id}`),
  
  createListing: (listingData) => api.post('/api/listings', listingData),
  
  updateListing: (id, listingData) => api.put(`/api/listings/${id}`, listingData),
  
  deleteListing: (id) => api.delete(`/api/listings/${id}`),
  
  getMyListings: () => api.get('/api/listings/host/my-listings'),
};

// Bookings API
export const bookingsAPI = {
  getMyBookings: () => api.get('/api/bookings'),
  
  getBooking: (id) => api.get(`/api/bookings/${id}`),
  
  createBooking: (bookingData) => api.post('/api/bookings', bookingData),
  
  updateBooking: (id, bookingData) => api.put(`/api/bookings/${id}`, bookingData),
  
  getHostBookings: () => api.get('/api/bookings/host/my-bookings'),
};

// Users API
export const usersAPI = {
  updateProfile: (userData) => api.put('/api/users/me', userData),
  
  getUser: (id) => api.get(`/api/users/${id}`),
  
  becomeHost: () => api.post('/api/users/me/become-host'),
};

// Maps API
export const mapsAPI = {
  geocode: (address) => api.get(`/api/maps/geocode?address=${encodeURIComponent(address)}`),
  
  reverseGeocode: (lat, lng) => api.get(`/api/maps/reverse-geocode?lat=${lat}&lng=${lng}`),
};

export default api;
