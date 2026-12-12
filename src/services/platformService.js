import apiClient from './apiClient.js';
import { requireBackendAcknowledgement } from '../utils/backendErrors.js';

function redactLogMessage(message) {
  return String(message || '')
    .replace(/\b(password|secret|token|api[_-]?key|authorization)\b(\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi, '$1$2[REDACTED]')
    .replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/gi, '[PRIVATE KEY REDACTED]');
}

export const platformService = {
  async testServerConnection(server) {
    return (await apiClient.post('/api/servers/test-connection', server)).data;
  },
  async startDeployment(deployment) {
    if (typeof File !== 'undefined' && deployment.archive instanceof File) {
      const formData = new FormData();
      formData.append('archive', deployment.archive);
      const { archive, ...fields } = deployment;
      formData.append('deployment', JSON.stringify(fields));
      const response = (await apiClient.post('/api/deployments', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })).data;
      return requireBackendAcknowledgement(response, 'deployment request');
    }
    const response = (await apiClient.post('/api/deployments', deployment)).data;
    return requireBackendAcknowledgement(response, 'deployment request');
  },
  async updateOperationalDeployment(id, patch) {
    const response = (await apiClient.patch(`/api/deployments/${encodeURIComponent(id)}`, patch)).data;
    return requireBackendAcknowledgement(response, 'deployment status update');
  },
  async redeploy(id, deployment) {
    const response = (await apiClient.post(`/api/deployments/${encodeURIComponent(id)}/redeploy`, deployment)).data;
    return requireBackendAcknowledgement(response, 'redeployment request');
  },
  async getDeploymentLogs(id) {
    const response = (await apiClient.get(`/api/deployments/${encodeURIComponent(id)}/logs`)).data;
    const lines = Array.isArray(response) ? response : response.logs || [];
    const sanitizedLines = lines.map((line) => ({ ...line, message: redactLogMessage(line.message) }));
    return Array.isArray(response) ? sanitizedLines : { ...response, logs: sanitizedLines };
  },
  async getMonitoring(serverId) {
    return (await apiClient.get(`/api/monitoring/${encodeURIComponent(serverId)}`)).data;
  },
  async getRecommendations(requirements = {}) {
    return (await apiClient.post('/api/recommendations', requirements)).data;
  },
};
