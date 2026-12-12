import assert from 'node:assert/strict';
import test from 'node:test';
import { aggregateMetric } from './aggregateMetric.js';

test('aggregate metric preserves unavailable latest samples', () => {
  assert.deepEqual(
    aggregateMetric({ serverA: { cpu: [25, null] } }, [{ id: 'serverA' }], 'cpu'),
    [25, null],
  );
});
