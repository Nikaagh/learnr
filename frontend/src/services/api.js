import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth endpoints
export const register = (data) => api.post('/auth/register', data)
export const login = (data) => api.post('/auth/login', data)
export const getCurrentUser = () => api.get('/auth/me')
export const refreshToken = () => api.post('/auth/refresh')

// Swipe endpoints
export const getSwipeCandidates = () => api.get('/swipe/candidates')
export const swipe = (data) => api.post('/swipe', data)

// Profile endpoints
export const getProfile = () => api.get('/profile')
export const updateProfile = (data) => api.put('/profile', data)

// Matches endpoints
export const getMatches = () => api.get('/matches')

// API endpoints
export const healthCheck = () => api.get('/health')
export const getUsers = () => api.get('/users')
export const getUser = (id) => api.get(`/users/${id}`)
export const getCourses = () => api.get('/courses')
export const createCourse = (data) => api.post('/courses', data)
export const createMatch = (data) => api.post('/matches', data)
export const getUserMatches = (userId) => api.get(`/matches/${userId}`)

export default api
