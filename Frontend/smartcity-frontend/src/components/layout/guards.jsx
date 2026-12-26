import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_HOME } from '../../utils/constants.js';
import ForbiddenPage from '../../pages/shared/ForbiddenPage.jsx';

// Only signed-in users may enter.
export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}

// Only the listed roles may enter. The backend enforces this too; this keeps the UI honest.
export function RequireRole({ roles }) {
  const { role } = useAuth();
  if (!roles.includes(role)) return <ForbiddenPage />;
  return <Outlet />;
}

// Login/register are pointless once signed in.
export function PublicOnly() {
  const { isAuthenticated, role } = useAuth();
  if (isAuthenticated) return <Navigate to={ROLE_HOME[role] || '/'} replace />;
  return <Outlet />;
}

// "/" sends each role to its own home.
export function RoleRedirect() {
  const { role } = useAuth();
  return <Navigate to={ROLE_HOME[role] || '/profile'} replace />;
}
