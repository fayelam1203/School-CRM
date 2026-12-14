import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function RequireAuth({
  allowAwaiting = false,
  adminOnly = false,
}: {
  allowAwaiting?: boolean
  adminOnly?: boolean
}) {
  const { session, currentUser } = useAuth()
  const location = useLocation()

  if (!session || !currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!currentUser.roleId && !allowAwaiting) {
    return <Navigate to="/awaiting-access" replace />
  }

  if (adminOnly && !currentUser.access?.canManageUsers) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
