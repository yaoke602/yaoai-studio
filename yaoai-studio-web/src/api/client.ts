import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  timeout: 180000
})

api.interceptors.response.use(
  response => response,
  error => {
    if (axios.isAxiosError(error)) {
      const message = (error.response?.data as { message?: unknown } | undefined)?.message
      if (typeof message === 'string' && message.trim()) {
        return Promise.reject(new Error(message))
      }
    }
    return Promise.reject(error)
  }
)

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

export function getVisitorId() {
  const key = 'yaoai-studio-visitor-id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = generateUUID()
    localStorage.setItem(key, id)
  }
  return id
}
