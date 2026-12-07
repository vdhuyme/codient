import axios from 'axios'
import { UNAUTHORIZED } from './http-status-code'
import { config } from './config'
import { useAuthStore } from '@/stores/auth.store'

const api = axios.create({
  baseURL: config.baseUrl
})

api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState()
  if (accessToken) {
    config.headers['Authorization'] = `Bearer ${accessToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config
    const { refreshToken, setAccessToken, logout } = useAuthStore.getState()

    if (error.response?.status === UNAUTHORIZED && !originalRequest._retry && refreshToken) {
      originalRequest._retry = true
      try {
        const response = await axios.post(`${config.baseUrl}/auth/refresh-token`, { refreshToken })
        const newAccessToken = response.data.data

        setAccessToken(newAccessToken)
        api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`

        return api(originalRequest)
      } catch (err) {
        console.error('Token refresh failed:', err)
        logout()

        setTimeout(() => {
          window.location.href = '/login'
        }, 500)

        return Promise.reject(err)
      }
    }

    return Promise.reject(error.response)
  }
)

export default api
