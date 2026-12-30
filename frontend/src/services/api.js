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

// Handle token refresh on 401 errors
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    // Skip token refresh for login and registration
    if (
      originalRequest.url === '/auth/login' ||
      originalRequest.url === '/auth/register'
    ) {
      return Promise.reject(error)
    }
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshTokenValue = localStorage.getItem('refresh_token')
      if (!refreshTokenValue) {
        // No refresh token, redirect to login
        localStorage.clear()
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
          headers: {
            Authorization: `Bearer ${refreshTokenValue}`
          }
        })
        const { access_token } = response.data
        localStorage.setItem('access_token', access_token)
        api.defaults.headers.common.Authorization = `Bearer ${access_token}`
        processQueue(null, access_token)
        return api(originalRequest)
      } catch (err) {
        processQueue(err, null)
        localStorage.clear()
        window.location.href = '/login'
        return Promise.reject(err)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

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

// Messages endpoints
export const getConversations = () => api.get('/messages/conversations')
export const getUnreadCount = () => api.get('/messages/unread-count')

// API endpoints
export const healthCheck = () => api.get('/health')
export const getUsers = () => api.get('/users')
export const getUser = (id) => api.get(`/users/${id}`)
export const getCourses = () => api.get('/courses')
export const createCourse = (data) => api.post('/courses', data)
export const createMatch = (data) => api.post('/matches', data)
export const getUserMatches = (userId) => api.get(`/matches/${userId}`)

export default api
