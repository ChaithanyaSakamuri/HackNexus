import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route Guard: Redirects unauthorized users to the login screen.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  // Show a professional skeleton loader when checking session status
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6">
        <div className="w-full max-w-md space-y-4 animate-pulse">
          <div className="h-10 bg-slate-200 rounded-lg w-3/4 mx-auto"></div>
          <div className="h-4 bg-slate-200 rounded-lg w-1/2 mx-auto"></div>
          <div className="h-12 bg-slate-200 rounded-lg w-full"></div>
          <div className="h-12 bg-slate-200 rounded-lg w-full"></div>
          <div className="h-12 bg-slate-200 rounded-lg w-full"></div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Render children if wrapped directly, otherwise render nested Outlet
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
