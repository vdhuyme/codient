import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth.store'

const PrivateRoute = () => {
  const isLoggedIn = useAuthStore((state) => !!state.accessToken)
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" />
}

export default PrivateRoute
