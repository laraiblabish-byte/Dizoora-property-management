import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { ROLE_HOME_ROUTES } from '../data/mockUsers'

export function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const homeRoute = ROLE_HOME_ROUTES[user.role] || '/login'
    return <Navigate to={homeRoute} replace />
  }

  return <Outlet />
}
