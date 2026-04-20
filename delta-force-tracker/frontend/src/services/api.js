import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// 响应拦截器
api.interceptors.response.use(
  response => response.data,
  error => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// 交易行相关API
export const tradingApi = {
  getItems: (params) => api.get('/items', { params }),
  getItem: (id) => api.get(`/items/${id}`),
  getItemPrices: (id, days = 30) => api.get(`/items/${id}/prices`, { params: { days } }),
  getCategories: () => api.get('/items/meta/categories'),
  getRarities: () => api.get('/items/meta/rarities'),
  search: (keyword) => api.get(`/items/search/${keyword}`)
}

// 市场相关API
export const marketApi = {
  getItems: (params) => api.get('/market', { params }),
  getItem: (id) => api.get(`/market/${id}`),
  getItemPrices: (id, days = 30) => api.get(`/market/${id}/prices`, { params: { days } }),
  getCategories: () => api.get('/market/meta/categories'),
  getTrending: () => api.get('/market/trending/hot')
}

// 用户认证API
export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  register: (data) => api.post('/auth/register', data),
  verify: (token) => api.post('/auth/verify', { token })
}

// 用户相关API
export const userApi = {
  getFavorites: (userId, type) => api.get(`/users/${userId}/favorites`, { params: { type } }),
  addFavorite: (userId, itemId) => api.post(`/users/${userId}/favorites`, { itemId }),
  removeFavorite: (userId, itemId) => api.delete(`/users/${userId}/favorites/${itemId}`),
  getAlerts: (userId) => api.get(`/users/${userId}/alerts`),
  addAlert: (userId, data) => api.post(`/users/${userId}/alerts`, data),
  removeAlert: (userId, alertId) => api.delete(`/users/${userId}/alerts/${alertId}`)
}

// 游戏真实数据API
export const gameApi = {
  getItems: (params) => api.get('/game/items', { params }),
  getItemPrices: (id) => api.get(`/game/items/${id}/prices`),
  getPlaces: (params) => api.get('/game/places', { params })
}

// 凭证管理API
export const credentialsApi = {
  save: (data) => api.post('/credentials', data),
  getStatus: () => api.get('/credentials/status'),
  delete: () => api.delete('/credentials')
}

// 交易信息API
export const tradesApi = {
  getTrades: (params) => api.get('/trades', { params }),
  create: (data) => api.post('/trades', data),
  getTrade: (id) => api.get(`/trades/${id}`),
  update: (id, data) => api.put(`/trades/${id}`, data),
  delete: (id) => api.delete(`/trades/${id}`),
  close: (id) => api.post(`/trades/${id}/close`)
}

export default api
