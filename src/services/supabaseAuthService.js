import { getSupabaseClient } from '../lib/supabaseClient.js';

function requireNoError(error) {
  if (error) throw error;
}

function mapUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
  };
}

export async function signIn(credentials) {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword(credentials);
  requireNoError(error);
  return mapUser(data.user);
}

export async function signUp({ name, email, password }) {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: { data: { name: name.trim() } },
  });
  requireNoError(error);
  return { user: mapUser(data.user), confirmationRequired: !data.session };
}

export async function signOut() {
  const { error } = await getSupabaseClient().auth.signOut();
  requireNoError(error);
}

export async function updateProfile({ name }) {
  const { data, error } = await getSupabaseClient().auth.updateUser({
    data: { name: name.trim() },
  });
  requireNoError(error);
  return mapUser(data.user);
}

export async function changePassword({ currentPassword, newPassword }, user) {
  if (!user?.email) throw new Error('Sign in again before changing your password.');
  const client = getSupabaseClient();
  const { error: signInError } = await client.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });
  requireNoError(signInError);
  const { error } = await client.auth.updateUser({ password: newPassword });
  requireNoError(error);
  return { message: 'Password updated.' };
}

export async function requestPasswordReset(email) {
  const redirectTo = `${window.location.origin}/reset-password`;
  const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, { redirectTo });
  requireNoError(error);
  return { message: 'If this address is registered, reset instructions will be sent.' };
}

export async function updatePassword(password) {
  const { data, error } = await getSupabaseClient().auth.updateUser({ password });
  requireNoError(error);
  return mapUser(data.user);
}

export function mapAuthUser(user) {
  return mapUser(user);
}
