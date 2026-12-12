import assert from 'node:assert/strict';
import test from 'node:test';
import { isSafeGitUrl, parseEnvironmentVariables, validateDeploymentForm } from './validation.js';

test('environment variables preserve equals signs in values', () => {
  assert.deepEqual(parseEnvironmentVariables('MODE=production\nAPI_URL=https://example.test/a?x=a=b'), {
    MODE: 'production',
    API_URL: 'https://example.test/a?x=a=b',
  });
});

test('environment variables reject malformed or unsafe names', () => {
  assert.throws(() => parseEnvironmentVariables('NOT VALID=value'), /Invalid environment variable name/);
  assert.throws(() => parseEnvironmentVariables('MISSING_VALUE'), /Use KEY=value/);
});

test('Git URLs must not embed credentials', () => {
  assert.equal(isSafeGitUrl('https://github.com/acme/app.git'), true);
  assert.equal(isSafeGitUrl('git@github.com:acme/app.git'), true);
  assert.equal(isSafeGitUrl('https://token@example.com/acme/app.git'), false);
});

test('deployment validation requires a workspace server and valid port', () => {
  const form = {
    name: 'web',
    sourceType: 'image',
    dockerImage: 'example/web:latest',
    serverId: 'missing',
    port: '70000',
    requirements: { cpuCores: 1, ramGB: 2, storageGB: 10 },
    environmentText: '',
  };
  const errors = validateDeploymentForm(form, null, [{ id: 'offline', status: 'Offline' }]);
  assert.equal(errors.serverId, 'Select a server in your workspace.');
  assert.equal(errors.port, 'Enter a port between 1 and 65535.');

  const offlineTargetErrors = validateDeploymentForm({ ...form, serverId: 'offline', port: '8080' }, null, [{ id: 'offline', status: 'Offline' }]);
  assert.deepEqual(offlineTargetErrors, {});
});
