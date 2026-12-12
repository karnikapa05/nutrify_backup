import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({
  children,
  requireAuth = true,
  allowedRole,
}) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRole === 'admin' && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole === 'user' && isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
