import assert from 'node:assert/strict';
import test from 'node:test';
import { appendUnavailableSample, markAggregateMetricsUnavailable, markServerMetricsUnavailable } from './unavailableMetrics.js';

test('unavailable telemetry appends a gap instead of a fabricated zero', () => {
  assert.deepEqual(appendUnavailableSample([20, 30]), [20, 30, null]);
  assert.deepEqual(appendUnavailableSample([]), []);
  assert.deepEqual(markAggregateMetricsUnavailable({ cpu: [20], memory: [] }), {
    cpu: [20, null],
    memory: [],
  });
});

test('server metrics are marked unavailable while historical samples are retained', () => {
  assert.deepEqual(markServerMetricsUnavailable({ cpu: [15], uptime: '2 days' }), {
    cpu: [15, null],
    memory: [],
    storage: [],
    network: [],
    upload: [],
    download: [],
    uptime: 'Unavailable',
    runningApplications: undefined,
  });
});
