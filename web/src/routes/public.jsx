import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'

const PublicRoute = () => {
  const isLoggedIn = useAuthStore((state) => !!state.accessToken)
  return isLoggedIn ? <Navigate to="/" replace /> : <Outlet />
}

export default PublicRoute
