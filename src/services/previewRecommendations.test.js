import assert from 'node:assert/strict';
import test from 'node:test';
import { rankPreviewServers } from './previewRecommendations.js';

const requirements = { cpuCores: 2, ramGB: 4, storageGB: 20 };

test('preview recommendation ranks a lower-workload server with sufficient capacity first', () => {
  const servers = [
    { id: 'busy', name: 'busy', serverType: 'Cloud', status: 'Online', cpuCores: 4, ramGB: 16, storageGB: 100, cpu: 88, memory: 82, disk: 75 },
    { id: 'available', name: 'available', serverType: 'Local', status: 'Online', cpuCores: 8, ramGB: 32, storageGB: 250, cpu: 15, memory: 20, disk: 12 },
  ];

  const results = rankPreviewServers(servers, requirements);

  assert.equal(results[0].serverId, 'available');
  assert.equal(results[0].recommended, true);
  assert.ok(results[0].score > results[1].score);
});

test('preview recommendation does not recommend an offline or undersized server', () => {
  const servers = [
    { id: 'offline', name: 'offline', serverType: 'Cloud', status: 'Offline', cpuCores: 16, ramGB: 64, storageGB: 500, cpu: 5, memory: 5, disk: 5 },
    { id: 'small', name: 'small', serverType: 'Local', status: 'Online', cpuCores: 1, ramGB: 2, storageGB: 10, cpu: 15, memory: 20, disk: 12 },
  ];

  const results = rankPreviewServers(servers, requirements);

  assert.ok(results.every((result) => !result.recommended));
  assert.ok(results.every((result) => result.score === 0));
});
