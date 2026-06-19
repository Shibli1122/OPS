import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

// Front-end route guard. Note: real enforcement happens server-side in
// electron/ipcHandlers.js (requireOwner). This guard exists purely to
// give workers a clean UX (redirect instead of a broken/forbidden screen),
// not as the security boundary itself.
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'owner' ? '/owner/dashboard' : '/worker/pos'} replace />;
  }
  return children;
}
