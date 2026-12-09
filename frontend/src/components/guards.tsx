import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ForbiddenPage from '../pages/ForbiddenPage';
import LoadingPage from '../pages/LoadingPage';
import type { Role } from '../types';

export function ProtectedRoute() {
  const { user, initializing } = useAuth();
  const location = useLocation();
  if (initializing) return <LoadingPage />;
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />;
}

export interface RoleGuardProps {
  readonly roles: readonly Role[];
}

export function RoleGuard({ roles }: RoleGuardProps) {
  const { user } = useAuth();
  const userRole = user?.role?.toUpperCase();
  const allowed = roles.some((role) => role.toUpperCase() === userRole);
  return user && allowed ? <Outlet /> : <ForbiddenPage />;
}
