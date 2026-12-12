export function aggregateMetric(serverMetrics, servers, key, sum = false) {
  const series = servers.map((server) => serverMetrics[server.id]?.[key] || []);
  const length = Math.max(0, ...series.map((item) => item.length));
  return Array.from({ length }, (_, index) => {
    const values = series.map((item) => item[index]).filter(Number.isFinite);
    if (!values.length) return null;
    return sum
      ? values.reduce((total, value) => total + value, 0)
      : values.reduce((total, value) => total + value, 0) / values.length;
  }).filter((value) => value !== null);
}
