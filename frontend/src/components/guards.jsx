import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ForbiddenPage from '../pages/ForbiddenPage';

export function ProtectedRoute() {
  const { user } = useAuth();
  const loc = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: loc }} />;
}

export function RoleGuard({ roles }) {
  const { user } = useAuth();
  return user && roles.includes(user.role) ? <Outlet /> : <ForbiddenPage />;
}
