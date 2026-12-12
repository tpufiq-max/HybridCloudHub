import assert from 'node:assert/strict';
import test from 'node:test';
import {
  mapDeploymentRecord,
  mapServerRecord,
  toDatabaseStatus,
  toDeploymentRecord,
  toServerRecord,
} from './recordMappers.js';

test('server records map database columns without inventing telemetry or connectivity', () => {
  const server = mapServerRecord({
    id: 'server-id',
    user_id: 'user-id',
    name: 'edge-node',
    server_type: 'Local',
    ip_address: '192.168.1.40',
    operating_system: 'Ubuntu 24.04 LTS',
    cpu_cores: 4,
    ram_gb: '16',
    storage_gb: '256',
    status: 'disconnected',
    created_at: '2026-01-01T00:00:00Z',
  });

  assert.equal(server.id, 'server-id');
  assert.equal(server.status, 'Disconnected');
  assert.equal(server.cpu, null);
  assert.equal(server.memory, null);
  assert.equal(server.disk, null);
});

test('server status reflects only an explicit connected or disconnected value', () => {
  const record = {
    id: 'server-id',
    name: 'edge-node',
    server_type: 'Local',
    ip_address: '192.168.1.40',
    operating_system: 'Ubuntu 24.04 LTS',
    cpu_cores: 4,
    ram_gb: 16,
    storage_gb: 256,
  };

  assert.equal(mapServerRecord({ ...record, status: 'connected' }).status, 'Connected');
  assert.equal(mapServerRecord({ ...record, status: 'online' }).status, 'Connected');
  assert.equal(mapServerRecord({ ...record, status: 'disconnected' }).status, 'Disconnected');
  assert.equal(mapServerRecord(record).status, 'Disconnected');
});

test('server writes include only columns supported by the Supabase schema', () => {
  assert.deepEqual(toServerRecord({
    name: ' edge-node ',
    serverType: 'Local',
    ip: '192.168.1.40',
    os: 'Ubuntu 24.04 LTS',
    cpuCores: '4',
    ramGB: '16',
    storageGB: '256',
    sshKeyReference: 'not-persisted',
  }), {
    name: 'edge-node',
    server_type: 'Local',
    ip_address: '192.168.1.40',
    operating_system: 'Ubuntu 24.04 LTS',
    cpu_cores: 4,
    ram_gb: 16,
    storage_gb: 256,
  });
});

test('deployment records map related server and do not claim a running state', () => {
  const deployment = mapDeploymentRecord({
    id: 'deployment-id',
    user_id: 'user-id',
    server_id: 'server-id',
    app_name: 'billing-api',
    docker_image: null,
    status: 'pending',
    created_at: '2026-01-01T00:00:00Z',
  }, [{ id: 'server-id', name: 'edge-node' }]);

  assert.equal(deployment.application, 'billing-api');
  assert.equal(deployment.serverName, 'edge-node');
  assert.equal(deployment.status, 'Pending');
  assert.equal(deployment.version, '—');
});

test('deployment writes match the declared schema and status values normalize', () => {
  assert.deepEqual(toDeploymentRecord({
    id: 'deployment-id',
    name: 'billing-api',
    serverId: 'server-id',
    sourceType: 'image',
    dockerImage: 'registry.example/billing:1',
  }), {
    id: 'deployment-id',
    app_name: 'billing-api',
    server_id: 'server-id',
    docker_image: 'registry.example/billing:1',
  });
  assert.equal(toDatabaseStatus('Failed'), 'failed');
});
