import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService, dataMode } from '../services/platformService.js';
import { clearSessionUser, readSessionUser, saveSessionUser } from '../features/auth/sessionStorage.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSessionUser);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const expireSession = () => {
      clearSessionUser();
      setUser(null);
    };
    window.addEventListener('platform:unauthorized', expireSession);
    return () => window.removeEventListener('platform:unauthorized', expireSession);
  }, []);

  const completeAuth = (response) => {
    const nextUser = response.user || response;
    if (!nextUser?.email) throw new Error('The authentication response did not include a user email.');
    const sessionUser = {
      name: nextUser.name || nextUser.full_name || nextUser.email.split('@')[0],
      email: nextUser.email,
      demo: dataMode === 'mock',
    };
    saveSessionUser(sessionUser);
    setUser(sessionUser);
    return sessionUser;
  };

  const login = async (credentials) => {
    setLoading(true);
    try {
      return completeAuth(await authService.login(credentials));
    } finally {
      setLoading(false);
    }
  };

  const register = async (details) => {
    setLoading(true);
    try {
      return completeAuth(await authService.register(details));
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } finally {
      clearSessionUser();
      setUser(null);
      setLoading(false);
    }
  };

  const updateProfile = async (details) => {
    setLoading(true);
    try {
      const response = await authService.updateProfile(details);
      const nextUser = { ...user, ...(response.user || response), demo: dataMode === 'mock' };
      saveSessionUser(nextUser);
      setUser(nextUser);
      return nextUser;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (passwords) => {
    setLoading(true);
    try {
      return await authService.changePassword(passwords);
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(() => ({ user, loading, login, register, logout, updateProfile, changePassword }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
