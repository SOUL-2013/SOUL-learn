import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getDefaultDashboardPath, isRoleAuthorizedForPath } from '../../utils/academicFilters';
import { LoadingSkeleton } from '../ui/StateViews';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { account, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (!account) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!isRoleAuthorizedForPath(account.role, location.pathname)) {
    return <Navigate to={getDefaultDashboardPath(account.role)} replace />;
  }

  return <>{children}</>;
}
