import assert from 'node:assert/strict';
import test from 'node:test';
import { validateServerForm } from './validation.js';

const validLocalServer = {
  name: 'local-api',
  serverType: 'Local',
  ip: '192.168.1.25',
  os: 'Ubuntu 24.04 LTS',
  cpuCores: '4',
  ramGB: '16',
  storageGB: '256',
};

test('valid local server configuration passes validation', () => {
  assert.deepEqual(validateServerForm(validLocalServer), {});
});

test('valid cloud server configuration passes validation', () => {
  assert.deepEqual(validateServerForm({ ...validLocalServer, serverType: 'Cloud' }), {});
});

test('server validation rejects malformed addresses and invalid capacities', () => {
  const errors = validateServerForm({
    ...validLocalServer,
    ip: '192.168.1.999',
    cpuCores: '0',
    ramGB: 'invalid',
    storageGB: '-1',
  });

  assert.ok(errors.ip);
  assert.ok(errors.cpuCores);
  assert.ok(errors.ramGB);
  assert.ok(errors.storageGB);
});
