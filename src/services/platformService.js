import apiClient from './apiClient.js';
import {
  cloneMockData,
  mockActivity,
  mockDeployments,
  mockRecommendations,
  mockServers,
} from './mockData.js';
import { rankPreviewServers } from './previewRecommendations.js';

export const dataMode = import.meta.env.VITE_DATA_MODE === 'api' ? 'api' : 'mock';

const delay = (duration = 160) => new Promise((resolve) => window.setTimeout(resolve, duration));

function redactLogMessage(message) {
  return String(message || '')
    .replace(/\b(password|secret|token|api[_-]?key|authorization)\b(\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi, '$1$2[REDACTED]')
    .replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/gi, '[PRIVATE KEY REDACTED]');
}

export const authService = {
  async login(credentials) {
    if (dataMode === 'api') return (await apiClient.post('/api/auth/login', credentials)).data;
    await delay();
    return { user: { name: credentials.email.split('@')[0], email: credentials.email } };
  },
  async register(details) {
    if (dataMode === 'api') return (await apiClient.post('/api/auth/register', details)).data;
    await delay();
    return { user: { name: details.name, email: details.email } };
  },
  async forgotPassword(email) {
    if (dataMode === 'api') return (await apiClient.post('/api/auth/forgot-password', { email })).data;
    await delay();
    return { message: 'Preview flow complete. No password reset email was sent.' };
  },
  async updateProfile(details) {
    if (dataMode === 'api') return (await apiClient.patch('/api/auth/profile', details)).data;
    await delay();
    return { user: details };
  },
  async changePassword(passwords) {
    if (dataMode === 'api') return (await apiClient.post('/api/auth/password', passwords)).data;
    await delay();
    return { message: 'Password change was simulated; preview mode has no account password.' };
  },
  async logout() {
    if (dataMode === 'api') await apiClient.post('/api/auth/logout');
  },
};

export const platformService = {
  async getServers() {
    if (dataMode === 'api') return (await apiClient.get('/api/servers')).data;
    await delay();
    return cloneMockData(mockServers);
  },
  async getServer(id) {
    if (dataMode === 'api') return (await apiClient.get(`/api/servers/${encodeURIComponent(id)}`)).data;
    await delay();
    return cloneMockData(mockServers.find((server) => server.id === id) || null);
  },
  async addServer(server) {
    if (dataMode === 'api') return (await apiClient.post('/api/servers', server)).data;
    await delay();
    return {
      ...server,
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      status: 'Online',
      cpu: 0,
      memory: 0,
      disk: 0,
      networkMbps: 0,
      uptime: 'Preview connection',
    };
  },
  async testServerConnection(server) {
    if (dataMode === 'api') return (await apiClient.post('/api/servers/test-connection', server)).data;
    await delay(700);
    if (!server.ip || !server.sshUser) throw new Error('Enter a server IP address and SSH username before testing.');
    return { success: true, message: 'Connection configuration validated in preview mode.' };
  },
  async deleteServer(id) {
    if (dataMode === 'api') await apiClient.delete(`/api/servers/${encodeURIComponent(id)}`);
    else await delay();
  },
  async getDeployments() {
    if (dataMode === 'api') return (await apiClient.get('/api/deployments')).data;
    await delay();
    return cloneMockData(mockDeployments);
  },
  async createDeployment(deployment) {
    if (dataMode === 'api') {
      if (typeof File !== 'undefined' && deployment.archive instanceof File) {
        const formData = new FormData();
        formData.append('archive', deployment.archive);
        const { archive, ...fields } = deployment;
        formData.append('deployment', JSON.stringify(fields));
        return (await apiClient.post('/api/deployments', formData, { headers: { 'Content-Type': 'multipart/form-data' } })).data;
      }
      return (await apiClient.post('/api/deployments', deployment)).data;
    }
    await delay();
    const { environmentVariables, archive, ...safeDeployment } = deployment;
    return {
      ...safeDeployment,
      id: `dep-${crypto.randomUUID().slice(0, 8)}`,
      application: deployment.name,
      serverName: deployment.serverName || mockServers.find((server) => server.id === deployment.serverId)?.name || 'Unassigned',
      status: 'Building',
      time: 'just now',
      createdAt: new Date().toISOString(),
      duration: 'In progress',
    };
  },
  async updateDeployment(id, patch) {
    if (dataMode === 'api') return (await apiClient.patch(`/api/deployments/${encodeURIComponent(id)}`, patch)).data;
    await delay();
    return { id, ...patch };
  },
  async redeploy(id, sourceDeployment) {
    if (dataMode === 'api') return (await apiClient.post(`/api/deployments/${encodeURIComponent(id)}/redeploy`)).data;
    await delay();
    const deployment = sourceDeployment || mockDeployments.find((item) => item.id === id);
    if (!deployment) throw new Error('Deployment not found.');
    return {
      ...cloneMockData(deployment),
      id: `dep-${crypto.randomUUID().slice(0, 8)}`,
      status: 'Building',
      time: 'just now',
      createdAt: new Date().toISOString(),
      duration: 'In progress',
    };
  },
  async getDeploymentLogs(id) {
    let response;
    if (dataMode === 'api') {
      response = (await apiClient.get(`/api/deployments/${encodeURIComponent(id)}/logs`)).data;
    } else {
      await delay();
      response = [
        { time: '00:00:01', level: 'INFO', message: 'Preparing application build context' },
        { time: '00:00:04', level: 'INFO', message: 'Installing application dependencies' },
        { time: '00:00:17', level: 'INFO', message: 'Container image built successfully' },
        { time: '00:00:21', level: 'INFO', message: 'Health check passed; application is running' },
      ];
    }
    const lines = Array.isArray(response) ? response : response.logs || [];
    const sanitizedLines = lines.map((line) => ({ ...line, message: redactLogMessage(line.message) }));
    return Array.isArray(response) ? sanitizedLines : { ...response, logs: sanitizedLines };
  },
  async getMonitoring(serverId) {
    if (dataMode === 'api') {
      return (await apiClient.get(`/api/monitoring/${encodeURIComponent(serverId)}`)).data;
    }
    await delay();
    return null;
  },
  async getRecommendations(requirements = {}, servers = []) {
    if (dataMode === 'api') return (await apiClient.post('/api/recommendations', requirements)).data;
    await delay();
    return rankPreviewServers(servers.length ? servers : mockServers, requirements);
  },
  getActivity() {
    return cloneMockData(mockActivity);
  },
  getPreviewRecommendations() {
    return cloneMockData(mockRecommendations);
  },
};
