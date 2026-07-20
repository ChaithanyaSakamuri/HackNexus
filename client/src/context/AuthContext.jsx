import React, { createContext, useState, useEffect, useContext } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  /**
   * Initializes session: checks if user is logged in by fetching /api/auth/me
   */
  const checkSession = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/auth/me');
      if (res.success && res.data.user) {
        setUser(res.data.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      // Session doesn't exist (clean failure)
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  /**
   * Submits user credentials to sign in
   * @param {string} email 
   * @param {string} password 
   */
  const login = async (email, password) => {
    try {
      setLoading(true);
      const res = await axiosClient.post('/auth/login', { email, password });
      if (res.success && res.data.user) {
        setUser(res.data.user);
        setIsAuthenticated(true);
        return res;
      }
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
      throw error; // Let the caller form handle inline error rendering
    } finally {
      setLoading(false);
    }
  };

  /**
   * Submits registration form data
   * @param {Object} userData - Contains name, email, password, and role
   */
  const signup = async (userData) => {
    try {
      setLoading(true);
      const res = await axiosClient.post('/auth/signup', userData);
      if (res.success && res.data.user) {
        setUser(res.data.user);
        setIsAuthenticated(true);
        return res;
      }
    } catch (error) {
      setUser(null);
      setIsAuthenticated(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Clears session cookie on backend and resets state
   */
  const logout = async () => {
    try {
      setLoading(true);
      await axiosClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        login,
        signup,
        logout,
        refreshUser: checkSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Hook for consuming Context easily
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
