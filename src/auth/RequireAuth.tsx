import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './context'

/** Layout route: renders its children only for a logged-in user, otherwise sends them to /login. */
export default function RequireAuth() {
  const { session, loading } = useAuth()
  const location = useLocation()
  if (loading) {
    // The saved session resolves in milliseconds, so show an empty page rather than a spinner.
    return <div role="status" aria-label="Loading" className="min-h-screen" />
  }
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}
