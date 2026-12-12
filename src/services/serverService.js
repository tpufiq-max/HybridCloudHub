import { mapServerRecord, toServerRecord } from '../features/records/recordMappers.js';
import { getAuthenticatedSupabase } from './supabaseAccess.js';

export async function getServers() {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('servers')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data.map(mapServerRecord);
}

export async function getServer(serverId) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('servers')
    .select('*')
    .eq('user_id', userId)
    .eq('id', serverId)
    .single();

  if (error) throw error;
  return mapServerRecord(data);
}

export async function createServer(server) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('servers')
    .insert({ ...toServerRecord(server), user_id: userId })
    .select('*')
    .single();

  if (error) throw error;
  return mapServerRecord(data);
}

export async function updateServer(serverId, server) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('servers')
    .update(toServerRecord(server))
    .eq('user_id', userId)
    .eq('id', serverId)
    .select('*')
    .single();

  if (error) throw error;
  return mapServerRecord(data);
}

export async function deleteServer(serverId) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('servers')
    .delete()
    .eq('user_id', userId)
    .eq('id', serverId)
    .select('id')
    .single();

  if (error) throw error;
  return data;
}
