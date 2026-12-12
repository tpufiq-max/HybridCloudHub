import { displayStatus, mapDeploymentRecord, toDatabaseStatus, toDeploymentRecord } from '../features/records/recordMappers.js';
import { getAuthenticatedSupabase } from './supabaseAccess.js';

export async function getDeployments(servers = []) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('deployments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data.map((record) => mapDeploymentRecord(record, servers));
}

export async function getDeployment(deploymentId, servers = []) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('deployments')
    .select('*')
    .eq('user_id', userId)
    .eq('id', deploymentId)
    .single();

  if (error) throw error;
  return mapDeploymentRecord(data, servers);
}

export async function createDeployment(deployment) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('deployments')
    .insert({ ...toDeploymentRecord(deployment), user_id: userId, status: 'pending' })
    .select('*')
    .single();

  if (error) throw error;
  return mapDeploymentRecord(data, deployment.servers || []);
}

export async function updateDeploymentStatus(deploymentId, status) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('deployments')
    .update({ status: toDatabaseStatus(status) })
    .eq('user_id', userId)
    .eq('id', deploymentId)
    .select('*')
    .single();

  if (error) throw error;
  return { ...data, status: displayStatus(data.status, 'pending') };
}

export async function deleteDeployment(deploymentId) {
  const { client, userId } = await getAuthenticatedSupabase();
  const { data, error } = await client
    .from('deployments')
    .delete()
    .eq('user_id', userId)
    .eq('id', deploymentId)
    .select('id')
    .single();

  if (error) throw error;
  return data;
}
