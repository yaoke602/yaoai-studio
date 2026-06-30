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

export function getVisitorId() {
  const key = 'yaoai-studio-visitor-id'
  let id = localStorage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(key, id)
  }
  return id
}
