import assert from 'node:assert/strict';
import test from 'node:test';
import { getDeploymentStatus, isBackendUnavailable, requireBackendAcknowledgement, requireServerConnectionSuccess } from './backendErrors.js';

test('backend connection failures are distinguished from API responses', () => {
  assert.equal(isBackendUnavailable({ code: 'ERR_NETWORK' }), true);
  assert.equal(isBackendUnavailable({ response: { status: 401 }, code: 'ERR_BAD_REQUEST' }), false);
  assert.equal(isBackendUnavailable({ code: 'ERR_CANCELED' }), false);
});

test('deployment acknowledgements require explicit success or a reported status', () => {
  assert.equal(requireBackendAcknowledgement({ success: true }, 'deployment').success, true);
  assert.equal(getDeploymentStatus({ deployment: { status: 'building' } }), 'building');
  assert.equal(getDeploymentStatus({ success: true }), '');
  assert.throws(() => requireBackendAcknowledgement({}, 'deployment'), /did not confirm/);
  assert.throws(() => requireBackendAcknowledgement({ success: false }, 'deployment'), /rejected/);
});

test('server connection tests require explicit backend confirmation', () => {
  assert.equal(requireServerConnectionSuccess({ success: true }).success, true);
  assert.throws(() => requireServerConnectionSuccess({}), /did not confirm/);
  assert.throws(() => requireServerConnectionSuccess({ success: false }), /did not confirm/);
});
