import assert from 'node:assert/strict';
import test from 'node:test';
import { validateServerForm } from './validation.js';

const validLocalServer = {
  name: 'local-api',
  serverType: 'Local',
  provider: 'On-prem',
  ip: '192.168.1.25',
  region: '',
  sshUser: 'deploy',
  sshPort: '22',
  sshKeyReference: 'vault://servers/local-api',
  cpuCores: '4',
  ramGB: '16',
  storageGB: '256',
};

test('valid local server configuration passes validation', () => {
  assert.deepEqual(validateServerForm(validLocalServer), {});
});

test('cloud server requires a region and accepts supported numeric fields', () => {
  const form = { ...validLocalServer, serverType: 'Cloud', provider: 'Azure', region: '' };
  assert.equal(validateServerForm(form).region, 'Enter the cloud region.');

  form.region = 'eastus';
  assert.deepEqual(validateServerForm(form), {});
});

test('server validation rejects malformed addresses, ports, capacities, and private key material', () => {
  const errors = validateServerForm({
    ...validLocalServer,
    ip: '192.168.1.999',
    sshPort: '70000',
    sshKeyReference: '-----BEGIN PRIVATE KEY-----',
    cpuCores: '0',
    ramGB: 'invalid',
    storageGB: '-1',
  });

  assert.ok(errors.ip);
  assert.ok(errors.sshPort);
  assert.match(errors.sshKeyReference, /Do not paste key material/);
  assert.ok(errors.cpuCores);
  assert.ok(errors.ramGB);
  assert.ok(errors.storageGB);
});
