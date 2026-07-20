import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route Guard: Protects routes, ensuring only specific user roles can access.
 * @param {string[]} allowedRoles - List of authorized roles, e.g. ['admin', 'organizer']
 */
const RoleRoute = ({ allowedRoles, children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  // Show a professional skeleton loader when checking session status
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6">
        <div className="w-full max-w-md space-y-4 animate-pulse">
          <div className="h-10 bg-slate-200 rounded-lg w-2/3 mx-auto"></div>
          <div className="h-12 bg-slate-200 rounded-lg w-full"></div>
          <div className="h-12 bg-slate-200 rounded-lg w-full"></div>
        </div>
      </div>
    );
  }

  // Redirect to login if user session is not active
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect to unauthorized route if role is not permitted
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Render children if wrapped directly, otherwise render nested Outlet
  return children ? children : <Outlet />;
};

export default RoleRoute;
