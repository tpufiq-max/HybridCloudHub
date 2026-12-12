const seriesKeys = ['cpu', 'memory', 'storage', 'network', 'upload', 'download'];

export function appendUnavailableSample(series = []) {
  return series.length ? [...series.slice(-23), null] : [];
}

export function markServerMetricsUnavailable(metrics = {}) {
  return {
    ...metrics,
    ...Object.fromEntries(seriesKeys.map((key) => [key, appendUnavailableSample(metrics[key] || [])])),
    uptime: 'Unavailable',
    runningApplications: undefined,
  };
}

export function markAggregateMetricsUnavailable(metrics) {
  return Object.fromEntries(Object.entries(metrics).map(([key, series]) => [
    key,
    appendUnavailableSample(series),
  ]));
}
