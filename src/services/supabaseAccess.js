import { getSupabaseClient } from '../lib/supabaseClient.js';

export async function getAuthenticatedSupabase() {
  const client = getSupabaseClient();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Sign in before accessing workspace data.');
  return { client, userId: data.user.id };
}
