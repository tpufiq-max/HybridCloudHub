const statusLabels = {
  building: 'Building',
  connected: 'Connected',
  deploying: 'Deploying',
  disconnected: 'Disconnected',
  failed: 'Failed',
  offline: 'Disconnected',
  online: 'Connected',
  pending: 'Pending',
  running: 'Running',
  stopped: 'Stopped',
  warning: 'Warning',
};

export function displayStatus(status, fallback) {
  const value = String(status || fallback).trim();
  return statusLabels[value.toLowerCase()] || value;
}

export function mapServerRecord(record) {
  return {
    id: record.id,
    userId: record.user_id,
    name: record.name,
    serverType: record.server_type,
    provider: '—',
    region: '—',
    ip: record.ip_address,
    os: record.operating_system,
    cpuCores: Number(record.cpu_cores),
    ramGB: Number(record.ram_gb),
    storageGB: Number(record.storage_gb),
    status: displayStatus(record.status, 'disconnected'),
    cpu: null,
    memory: null,
    disk: null,
    networkMbps: null,
    uptime: 'Unavailable',
    createdAt: record.created_at,
  };
}

export function toServerRecord(server) {
  return {
    name: server.name.trim(),
    server_type: server.serverType,
    ip_address: server.ip.trim(),
    operating_system: server.os,
    cpu_cores: Number(server.cpuCores),
    ram_gb: Number(server.ramGB),
    storage_gb: Number(server.storageGB),
  };
}

export function mapDeploymentRecord(record, servers = []) {
  const server = servers.find((item) => item.id === record.server_id);
  return {
    id: record.id,
    userId: record.user_id,
    serverId: record.server_id,
    serverName: server?.name || 'Unassigned',
    application: record.app_name,
    name: record.app_name,
    dockerImage: record.docker_image,
    version: record.docker_image || '—',
    environment: '—',
    status: displayStatus(record.status, 'pending'),
    createdAt: record.created_at,
    time: record.created_at,
    duration: '—',
  };
}

export function toDeploymentRecord(deployment) {
  const dockerImage = typeof deployment.dockerImage === 'string' ? deployment.dockerImage.trim() : null;
  const record = {
    app_name: deployment.application?.trim() || deployment.name.trim(),
    server_id: deployment.serverId || null,
    docker_image: dockerImage || null,
  };
  if (deployment.id) record.id = deployment.id;
  return record;
}

export function toDatabaseStatus(status) {
  return String(status || '').toLowerCase();
}
