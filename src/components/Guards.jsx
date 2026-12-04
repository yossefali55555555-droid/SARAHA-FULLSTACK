import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

function Loading() {
  return (
    <div className="center-note" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>بنحمّل...</span>
    </div>
  )
}

export function Private({ children }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export function Guest({ children }) {
  const { user, ready } = useAuth()
  if (!ready) return <Loading />
  if (user) return <Navigate to="/dashboard" replace />
  return children
}
