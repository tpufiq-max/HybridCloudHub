import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getSupabaseClient } from '../lib/supabaseClient.js';
import {
  changePassword as changeSupabasePassword,
  mapAuthUser,
  requestPasswordReset,
  signIn,
  signOut,
  signUp,
  updatePassword,
  updateProfile as updateSupabaseProfile,
} from '../services/supabaseAuthService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let subscription;
    try {
      const client = getSupabaseClient();
      const result = client.auth.onAuthStateChange((_event, session) => {
        setUser(mapAuthUser(session?.user));
        setAuthError('');
        setLoading(false);
      });
      subscription = result.data.subscription;
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Supabase authentication is not configured.');
      setLoading(false);
    }

    return () => subscription?.unsubscribe();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    setAuthError('');
    try {
      const nextUser = await signIn(credentials);
      setUser(nextUser);
      return nextUser;
    } finally {
      setLoading(false);
    }
  };

  const register = async (details) => {
    setLoading(true);
    setAuthError('');
    try {
      const result = await signUp(details);
      if (!result.confirmationRequired) setUser(result.user);
      return result;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut();
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (details) => {
    setLoading(true);
    try {
      const nextUser = await updateSupabaseProfile(details);
      setUser(nextUser);
      return nextUser;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (passwords) => {
    setLoading(true);
    try {
      return await changeSupabasePassword(passwords, user);
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async (email) => requestPasswordReset(email);
  const resetPassword = async (password) => {
    setLoading(true);
    try {
      const nextUser = await updatePassword(password);
      setUser(nextUser);
      return nextUser;
    } finally {
      setLoading(false);
    }
  };

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    sendPasswordReset,
    resetPassword,
  }), [user, loading, authError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
