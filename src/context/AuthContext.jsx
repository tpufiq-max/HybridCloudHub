import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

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

  // MyCloud database profile and role

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const userId = user?.id || null;

  // Existing Supabase authentication

  useEffect(() => {

    let subscription;

    try {

      const client = getSupabaseClient();

      const result = client.auth.onAuthStateChange(
        (_event, session) => {

          setUser(mapAuthUser(session?.user));
          setAuthError('');
          setLoading(false);

        }
      );

      subscription = result.data.subscription;

    } catch (error) {

      setAuthError(
        error instanceof Error
          ? error.message
          : 'Supabase authentication is not configured.'
      );

      setLoading(false);

    }

    return () => subscription?.unsubscribe();

  }, []);

  // Retrieve the authenticated user's database profile

  useEffect(() => {

    let cancelled = false;

    setProfile(null);
    setProfileError('');

    if (!userId) {

      setProfileLoading(false);

      return;

    }

    setProfileLoading(true);

    async function loadProfile() {

      try {

        const client = getSupabaseClient();

        const { data, error } = await client
          .from('profiles')
          .select('id, full_name, role, created_at, updated_at')
          .eq('id', userId)
          .single();

        if (error) throw error;

        if (!cancelled) {

          setProfile(data);

        }

      } catch (error) {

        if (!cancelled) {

          setProfile(null);

          setProfileError(
            error?.message || 'Unable to load user profile.'
          );

        }

      } finally {

        if (!cancelled) {

          setProfileLoading(false);

        }

      }

    }

    loadProfile();

    return () => {

      cancelled = true;

    };

  }, [userId]);

  // Never trust roles from editable authentication metadata

  const currentProfile =
    userId && profile?.id === userId
      ? profile
      : null;

  const role = currentProfile?.role || null;

  const isAdmin = role === 'admin';

  // Login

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

  // Registration

  const register = async (details) => {

    setLoading(true);
    setAuthError('');

    try {

      const result = await signUp(details);

      if (!result.confirmationRequired) {

        setUser(result.user);

      }

      return result;

    } finally {

      setLoading(false);

    }

  };

  // Logout

  const logout = async () => {

    setLoading(true);

    try {

      await signOut();

      setUser(null);
      setProfile(null);
      setProfileError('');

    } finally {

      setLoading(false);

    }

  };

  // Update profile

  const updateProfile = async (details) => {

    setLoading(true);

    try {

      const nextUser = await updateSupabaseProfile(details);

      setUser(nextUser);

      const client = getSupabaseClient();

      const { data, error } = await client
        .from('profiles')
        .update({
          full_name: details.name.trim()
        })
        .eq('id', nextUser.id)
        .select('id, full_name, role, created_at, updated_at')
        .single();

      if (error) throw error;

      setProfile(data);

      return nextUser;

    } finally {

      setLoading(false);

    }

  };

  // Change password

  const changePassword = async (passwords) => {

    setLoading(true);

    try {

      return await changeSupabasePassword(passwords, user);

    } finally {

      setLoading(false);

    }

  };

  // Send password reset email

  const sendPasswordReset = async (email) => {

    return requestPasswordReset(email);

  };

  // Reset password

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

  // Expose authentication and role information

  const value = useMemo(() => ({

    user,
    loading,
    authError,

    profile: currentProfile,
    profileLoading,
    profileError,

    role,
    isAdmin,

    login,
    register,
    logout,
    updateProfile,
    changePassword,
    sendPasswordReset,
    resetPassword,

  }), [
    user,
    loading,
    authError,
    currentProfile,
    profileLoading,
    profileError,
    role,
    isAdmin
  ]);

  return (

    <AuthContext.Provider value={value}>

      {children}

    </AuthContext.Provider>

  );

}

export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {

    throw new Error(
      'useAuth must be used within AuthProvider'
    );

  }

  return context;

}