export const mockServers = [
  {
    id: 'srv-1042',
    name: 'production-api-01',
    serverType: 'Cloud',
    provider: 'AWS',
    region: 'us-east-1',
    status: 'Online',
    cpu: 38,
    memory: 62,
    disk: 47,
    networkMbps: 182,
    ip: '10.0.4.21',
    os: 'Ubuntu 24.04 LTS',
    cpuCores: 8,
    ramGB: 32,
    storageGB: 500,
    type: 'Compute optimized',
    uptime: '42 days',
  },
  {
    id: 'srv-1043',
    name: 'production-api-02',
    serverType: 'Cloud',
    provider: 'Azure',
    region: 'east-us',
    status: 'Online',
    cpu: 54,
    memory: 71,
    disk: 58,
    networkMbps: 126,
    ip: '10.0.4.22',
    os: 'Ubuntu 22.04 LTS',
    cpuCores: 8,
    ramGB: 32,
    storageGB: 500,
    type: 'General purpose',
    uptime: '28 days',
  },
  {
    id: 'srv-1044',
    name: 'analytics-worker-01',
    serverType: 'Local',
    provider: 'On-prem',
    region: 'San Francisco',
    status: 'Warning',
    cpu: 82,
    memory: 78,
    disk: 64,
    networkMbps: 84,
    ip: '192.168.1.24',
    os: 'Debian 12',
    cpuCores: 12,
    ramGB: 64,
    storageGB: 1000,
    type: 'Memory optimized',
    uptime: '9 days',
  },
  {
    id: 'srv-1045',
    name: 'staging-web-01',
    serverType: 'Local',
    provider: 'On-prem',
    region: 'New York',
    status: 'Online',
    cpu: 23,
    memory: 45,
    disk: 39,
    networkMbps: 48,
    ip: '192.168.1.31',
    os: 'Ubuntu 24.04 LTS',
    cpuCores: 4,
    ramGB: 16,
    storageGB: 256,
    type: 'General purpose',
    uptime: '16 days',
  },
];

export const mockDeployments = [
  {
    id: 'dep-8821',
    name: 'api-service',
    application: 'api-service',
    serverId: 'srv-1042',
    serverName: 'production-api-01',
    environment: 'Production',
    version: 'v2.8.1',
    status: 'Running',
    time: '2 min ago',
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    duration: '1m 42s',
    provider: 'AWS',
  },
  {
    id: 'dep-8820',
    name: 'web-dashboard',
    application: 'web-dashboard',
    serverId: 'srv-1043',
    serverName: 'production-api-02',
    environment: 'Staging',
    version: 'v1.14.0',
    status: 'Running',
    time: '18 min ago',
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    duration: '2m 08s',
    provider: 'Azure',
  },
  {
    id: 'dep-8819',
    name: 'analytics-pipeline',
    application: 'analytics-pipeline',
    serverId: 'srv-1044',
    serverName: 'analytics-worker-01',
    environment: 'Production',
    version: 'v3.2.4',
    status: 'Stopped',
    time: '1 hr ago',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    duration: '3m 16s',
    provider: 'On-prem',
  },
];

export const mockActivity = [
  { id: 'event-1', title: 'Deployment completed', detail: 'api-service v2.8.1 · AWS', time: '2 min ago', tone: 'success' },
  { id: 'event-2', title: 'Resource usage elevated', detail: 'analytics-worker-01 · 82% CPU', time: '8 min ago', tone: 'warning' },
  { id: 'event-3', title: 'Recommendation ready', detail: 'Potential savings of $128/month', time: '24 min ago', tone: 'info' },
  { id: 'event-4', title: 'Health check passed', detail: 'production-api-02 · Azure', time: '31 min ago', tone: 'success' },
];

function randomWalk(value, max = 96) {
  return Math.max(5, Math.min(max, Math.round(value + (Math.random() * 8 - 4))));
}

function history(base, max = 96) {
  return Array.from({ length: 24 }, (_, index) =>
    Math.max(4, Math.min(max, Math.round(base + Math.sin(index / 3) * (max === 96 ? 9 : 18) + (Math.random() * 10 - 5)))),
  );
}

export function createMockMetrics(servers = mockServers) {
  const activeServers = servers.filter((server) => ['Online', 'Healthy', 'Warning'].includes(server.status));
  if (!activeServers.length) return { cpu: [], memory: [], storage: [], network: [] };
  const average = (key) => servers.length
    ? activeServers.reduce((total, server) => total + server[key], 0) / activeServers.length
    : 0;
  return {
    cpu: history(average('cpu')),
    memory: history(average('memory')),
    storage: history(average('disk')),
    network: history(average('networkMbps'), 240),
  };
}

export function createMockServerMetrics(servers = mockServers) {
  return Object.fromEntries(servers.map((server) => [
    server.id,
    {
      cpu: server.status === 'Pending' ? [] : history(server.cpu),
      memory: server.status === 'Pending' ? [] : history(server.memory),
      storage: server.status === 'Pending' ? [] : history(server.disk),
      network: server.status === 'Pending' ? [] : history(server.networkMbps, 240),
      upload: server.status === 'Pending' ? [] : history(Math.round(server.networkMbps * 0.42), 120),
      download: server.status === 'Pending' ? [] : history(Math.round(server.networkMbps * 0.58), 140),
      uptime: server.uptime,
      runningApplications: mockDeployments.filter((deployment) => deployment.serverId === server.id && deployment.status === 'Running').length,
    },
  ]));
}

export function advanceMockTelemetry(servers, metrics, serverMetrics) {
  const nextServers = servers.map((server) => {
    if (server.status === 'Pending') return server;
    const cpu = randomWalk(server.cpu);
    const memory = randomWalk(server.memory);
    const disk = randomWalk(server.disk);
    return {
      ...server,
      cpu,
      memory,
      disk,
      networkMbps: randomWalk(server.networkMbps, 240),
      status: cpu >= 88 || memory >= 91 || disk >= 94 ? 'Warning' : 'Online',
    };
  });
  const nextMetrics = Object.fromEntries(
    Object.entries(metrics).map(([key, values]) => {
      const current = values.at(-1) ?? 0;
      const max = key === 'network' ? 240 : 96;
      return [key, [...values.slice(1), randomWalk(current, max)]];
    }),
  );
  const nextServerMetrics = Object.fromEntries(nextServers.map((server) => {
    const current = serverMetrics[server.id] || {};
    if (server.status === 'Pending') return [server.id, current];
    const append = (key, value, max = 96) => [...(current[key] || []).slice(-23), randomWalk(value, max)];
    return [server.id, {
      ...current,
      cpu: append('cpu', server.cpu),
      memory: append('memory', server.memory),
      storage: append('storage', server.disk),
      network: append('network', server.networkMbps, 240),
      upload: append('upload', Math.round(server.networkMbps * 0.42), 120),
      download: append('download', Math.round(server.networkMbps * 0.58), 140),
    }];
  }));
  if (!nextServers.some((server) => ['Online', 'Healthy', 'Warning'].includes(server.status))) {
    return { servers: nextServers, metrics: { cpu: [], memory: [], storage: [], network: [] }, serverMetrics: nextServerMetrics };
  }
  return { servers: nextServers, metrics: nextMetrics, serverMetrics: nextServerMetrics };
}

export const mockRecommendations = [
  {
    id: 'rec-1',
    title: 'Right-size analytics-worker-01',
    detail: 'CPU and memory utilization are high during peak periods. Compare available compute capacity before your next deployment.',
    impact: 'Improve reliability',
    tone: 'amber',
  },
  {
    id: 'rec-2',
    title: 'Consolidate staging workloads',
    detail: 'staging-web-01 has significant headroom for non-production workloads.',
    impact: 'Reduce infrastructure cost',
    tone: 'blue',
  },
];

export function cloneMockData(value) {
  return JSON.parse(JSON.stringify(value));
}
