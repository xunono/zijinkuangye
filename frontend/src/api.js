/**
 * 前端统一 API 封装（增强版）
 * 开发环境：Vite 代理 /api -> localhost:3001；生产环境：后端同源托管。
 */
const API_BASE = '/api'

const getToken = () => localStorage.getItem('zijin_token')

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (res.status === 401) {
    localStorage.removeItem('zijin_token')
    localStorage.removeItem('zijin_user')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `请求失败: ${res.status}`)
  return data
}

export const api = {
  health: () => request('/health'),
  system: () => request('/system'),

  // 认证
  login: (username, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  register: (username, password) => request('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
  me: () => request('/auth/me'),

  // 文档
  getDocs: (params = {}) => request(`/docs${params && Object.keys(params).length ? '?' + new URLSearchParams(params) : ''}`),
  getDoc: (id) => request(`/docs/${id}`),
  addDoc: (data) => request('/docs', { method: 'POST', body: JSON.stringify(data) }),

  // 收藏 & 评论
  getFavorites: () => request('/favorites'),
  toggleFavorite: (id) => request(`/favorites/${id}`, { method: 'POST' }),
  addComment: (id, content) => request(`/comments/${id}`, { method: 'POST', body: JSON.stringify({ content }) }),

  // 智能采集
  getCollectionTasks: () => request('/collection/tasks'),
  runCollection: (name, source) => request('/collection/run', { method: 'POST', body: JSON.stringify({ name, source }) }),

  // 风险引擎
  getRiskRules: () => request('/risk/rules'),
  updateRiskRule: (id, weight, enabled) => request(`/risk/rules/${id}`, { method: 'PUT', body: JSON.stringify({ weight, enabled }) }),
  getRiskAnalysis: () => request('/risk/analyze'),

  // 图谱 / 图表 / 统计
  getGraph: () => request('/graph'),
  getKeywords: () => request('/keywords'),
  getStats: () => request('/stats'),
  getAnalysis: () => request('/analysis'),
  getLogs: () => request('/logs'),
  getSearchHistory: () => request('/search/history'),

  // 数据库 & 导出
  getDbTables: () => request('/db/tables'),
  exportUrl: () => `${API_BASE}/export/docs`,
}
