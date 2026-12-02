import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state via secure HttpOnly session cookie check
  const checkAuth = useCallback(async () => {
    // Purge any legacy tokens stored during Phase 1-3 to satisfy Phase 4 security requirements
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('bnh_auth_token');
        localStorage.removeItem('bnh_admin_auth');
        sessionStorage.removeItem('bnh_auth_token');
      }
    } catch (_) {
      // Local storage access error safeguard
    }

    try {
      const response = await authService.getProfile();
      if (response?.success && response?.data) {
        setUser(response.data);
      } else {
        setUser(null);
      }
    } catch (error) {
      // Unauthenticated or expired session cookie
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = (userData) => {
    setUser(userData);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Logout API error:', err);
    } finally {
      api.clearSessionToken();
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const response = await authService.getProfile();
      if (response?.success && response?.data) {
        setUser(response.data);
        return response.data;
      }
    } catch (err) {
      console.warn('Profile refresh failed:', err);
    }
    return null;
  };

  const role = user?.role || null;
  const isMainAdmin = role === 'MAIN_ADMIN';
  const isStaff = role === 'STAFF';
  const isPatient = role === 'PATIENT';

  const value = {
    user,
    role,
    isAuthenticated: Boolean(user),
    isMainAdmin,
    isStaff,
    isPatient,
    loading,
    login,
    logout,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
