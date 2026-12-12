import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { createDeployment as createDeploymentRecord, deleteDeployment as removeDeploymentRecord, getDeployments } from '../services/deploymentService.js';
import { createServer as createServerRecord, deleteServer as removeServerRecord, getServers, updateServer as updateServerRecord } from '../services/serverService.js';
import { updateDeploymentStatus } from '../services/deploymentService.js';
import { displayStatus } from '../features/records/recordMappers.js';
import { platformService } from '../services/platformService.js';
import { markAggregateMetricsUnavailable, markServerMetricsUnavailable } from '../features/monitoring/unavailableMetrics.js';
import {
  BACKEND_UNAVAILABLE_MESSAGE,
  getDeploymentStatus,
  isBackendUnavailable,
  requireServerConnectionSuccess,
  SERVER_TEST_BACKEND_UNAVAILABLE_MESSAGE,
} from '../utils/backendErrors.js';

const LiveDataContext = createContext(null);
const emptyMetrics = { cpu: [], memory: [], storage: [], network: [] };
const refreshIntervalMs = 5000;

function average(items, key) {
  const values = items
    .map((item) => item[key])
    .filter((value) => value != null && value !== '')
    .map(Number)
    .filter(Number.isFinite);
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
}

function metricValue(snapshot, key) {
  const value = snapshot?.[key] ?? snapshot?.metrics?.[key];
  const sample = Array.isArray(value) ? value.at(-1) : value;
  const number = sample == null || sample === '' ? NaN : Number(sample);
  if (!Number.isFinite(number)) {
    throw new Error(`Monitoring response is missing a numeric "${key}" value.`);
  }
  return number;
}

function appendMetrics(current, snapshots) {
  if (!current.cpu.length) {
    const historyByKey = Object.fromEntries(['cpu', 'memory', 'storage', 'network'].map((key) => [
      key,
      snapshots.map((snapshot) => {
        const value = snapshot?.[key] ?? snapshot?.metrics?.[key];
        const values = Array.isArray(value)
          ? value.filter((sample) => sample != null && sample !== '').map(Number).filter(Number.isFinite)
          : [metricValue(snapshot, key)];
        return values;
      }),
    ]));
    const length = Math.max(0, ...Object.values(historyByKey).flatMap((series) => series.map((item) => item.length)));
    return Object.fromEntries(Object.entries(historyByKey).map(([key, series]) => [
      key,
      Array.from({ length }, (_, index) => {
        const values = series.map((item) => item[index]).filter(Number.isFinite);
        return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
      }),
    ]));
  }
  const values = {
    cpu: average(snapshots.map((item) => ({ value: metricValue(item, 'cpu') })), 'value'),
    memory: average(snapshots.map((item) => ({ value: metricValue(item, 'memory') })), 'value'),
    storage: average(snapshots.map((item) => ({ value: metricValue(item, 'storage') })), 'value'),
    network: average(snapshots.map((item) => ({ value: metricValue(item, 'network') })), 'value'),
  };
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, [...current[key].slice(-23), value]]));
}

function normalizeMonitoring(server, snapshot) {
  return {
    ...server,
    cpu: metricValue(snapshot, 'cpu'),
    memory: metricValue(snapshot, 'memory'),
    disk: metricValue(snapshot, 'storage'),
    networkMbps: metricValue(snapshot, 'network'),
    status: displayStatus(snapshot.status, server.status),
  };
}

function optionalHistory(snapshot, key) {
  const value = snapshot?.[key] ?? snapshot?.metrics?.[key];
  if (value == null) return [];
  if (Array.isArray(value)) return value.filter((sample) => sample != null && sample !== '').map(Number).filter(Number.isFinite);
  if (value === '') return [];
  const number = Number(value);
  return Number.isFinite(number) ? [number] : [];
}

function mapServerMetrics(servers, snapshots, existing = null) {
  return Object.fromEntries(servers.map((server, index) => {
    const snapshot = snapshots[index];
    const current = existing?.[server.id] || {};
    const hasHistory = Object.values(current).some((values) => Array.isArray(values) && values.length);
    const append = (key) => {
      const history = optionalHistory(snapshot, key);
      if (!history.length) return current[key] || [];
      if (existing === null || !hasHistory) return history.slice(-24);
      return [...(current[key] || []).slice(-23), history.at(-1)];
    };
    return [server.id, {
      cpu: append('cpu'),
      memory: append('memory'),
      storage: append('storage'),
      network: append('network'),
      upload: append('upload'),
      download: append('download'),
      uptime: snapshot.uptime || server.uptime,
      runningApplications: snapshot.running_applications ?? snapshot.runningApplications,
    }];
  }));
}

function emptyServerMetrics(servers) {
  return Object.fromEntries(servers.map((server) => [server.id, {
    cpu: [],
    memory: [],
    storage: [],
    network: [],
    upload: [],
    download: [],
    uptime: server.uptime,
  }]));
}

export function LiveDataProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [servers, setServers] = useState([]);
  const [connectionTests, setConnectionTests] = useState({});
  const [deployments, setDeployments] = useState([]);
  const [metrics, setMetrics] = useState(emptyMetrics);
  const [serverMetrics, setServerMetrics] = useState({});
  const [activity, setActivity] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [telemetryError, setTelemetryError] = useState('');
  const serversRef = useRef(servers);
  const loadGeneration = useRef(0);

  serversRef.current = servers;

  const loadWorkspace = useCallback(async () => {
    const generation = ++loadGeneration.current;
    setLoading(true);
    setError('');
    setTelemetryError('');
    setConnectionTests({});
    if (!userId) {
      setServers([]);
      setDeployments([]);
      setMetrics(emptyMetrics);
      setServerMetrics({});
      setActivity([]);
      setRecommendations([]);
      setLastUpdated(null);
      setLoading(false);
      return;
    }

    setServers([]);
    setDeployments([]);
    setMetrics(emptyMetrics);
    setServerMetrics({});
    try {
      const [serverData, deploymentData] = await Promise.all([getServers(), getDeployments()]);
      if (generation !== loadGeneration.current) return;
      const serverNames = new Map(serverData.map((server) => [server.id, server.name]));
      const linkedDeployments = deploymentData.map((deployment) => ({
        ...deployment,
        serverName: serverNames.get(deployment.serverId) || 'Unassigned',
      }));
      setServers(serverData);
      setDeployments(linkedDeployments);
      setMetrics(emptyMetrics);
      setServerMetrics(emptyServerMetrics(serverData));
      setActivity([]);
      setRecommendations([]);
      setLastUpdated(new Date());
    } catch (loadError) {
      if (generation === loadGeneration.current) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load Supabase workspace records.');
      }
    } finally {
      if (generation === loadGeneration.current) setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadWorkspace();
    return () => { loadGeneration.current += 1; };
  }, [loadWorkspace]);

  const refresh = useCallback(async () => {
    if (!userId || !serversRef.current.length) return;
    try {
      const results = await Promise.allSettled(
        serversRef.current.map((server) => platformService.getMonitoring(server.id)),
      );
      const monitored = [];
      const failures = [];
      const failedServerIds = [];
      results.forEach((result, index) => {
        const server = serversRef.current[index];
        if (result.status === 'rejected') {
          failures.push(result.reason);
          failedServerIds.push(server.id);
          return;
        }
        try {
          monitored.push({ server, snapshot: result.value, updated: normalizeMonitoring(server, result.value) });
        } catch (monitorError) {
          failures.push(monitorError);
          failedServerIds.push(server.id);
        }
      });

      if (monitored.length || failedServerIds.length) {
        const monitoredServers = monitored.map((item) => item.server);
        const snapshots = monitored.map((item) => item.snapshot);
        const updates = new Map(monitored.map((item) => [item.server.id, item.updated]));
        const failedIds = new Set(failedServerIds);
        setServers((current) => current.map((server) => {
          if (updates.has(server.id)) return updates.get(server.id);
          if (!failedIds.has(server.id)) return server;
          return { ...server, cpu: null, memory: null, disk: null, networkMbps: null };
        }));
        setMetrics((current) => monitored.length
          ? appendMetrics(current, snapshots)
          : markAggregateMetricsUnavailable(current));
        setServerMetrics((current) => {
          const next = monitored.length
            ? mapServerMetrics(monitoredServers, snapshots, current)
            : { ...current };
          failedServerIds.forEach((serverId) => {
            next[serverId] = markServerMetricsUnavailable(current[serverId]);
          });
          return next;
        });
      }
      setTelemetryError(failures.length
        ? (failures.some(isBackendUnavailable)
          ? BACKEND_UNAVAILABLE_MESSAGE
          : failures[0] instanceof Error ? failures[0].message : 'Some server metrics are unavailable.')
        : '');
      setLastUpdated(new Date());
    } catch (refreshError) {
      setTelemetryError(isBackendUnavailable(refreshError)
        ? BACKEND_UNAVAILABLE_MESSAGE
        : refreshError instanceof Error ? refreshError.message : 'Unable to refresh server telemetry.');
      setServers((current) => current.map((server) => ({
        ...server,
        cpu: null,
        memory: null,
        disk: null,
        networkMbps: null,
      })));
      setMetrics((current) => markAggregateMetricsUnavailable(current));
      setServerMetrics((current) => Object.fromEntries(Object.entries(current).map(([serverId, currentMetrics]) => [
        serverId,
        markServerMetricsUnavailable(currentMetrics),
      ])));
    }
  }, [userId]);

  useEffect(() => {
    if (paused || loading || !userId) return undefined;
    const timer = window.setInterval(refresh, refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, [paused, loading, refresh, userId]);

  const addServer = useCallback(async (server) => {
    const created = await createServerRecord(server);
    setServers((current) => [created, ...current]);
    setServerMetrics((current) => ({ ...current, ...emptyServerMetrics([created]) }));
    return created;
  }, []);

  const markServerConnectionVerified = useCallback((serverId) => {
    setConnectionTests((current) => ({ ...current, [serverId]: { verifiedAt: new Date() } }));
  }, []);

  const clearServerConnectionVerification = useCallback((serverId) => {
    setConnectionTests((current) => {
      if (!current[serverId]) return current;
      const next = { ...current };
      delete next[serverId];
      return next;
    });
  }, []);

  const testServerConnection = useCallback(async (serverId, details) => {
    const server = serversRef.current.find((item) => item.id === serverId);
    if (!server) throw new Error('Server not found in the current workspace.');
    clearServerConnectionVerification(serverId);
    try {
      const result = await platformService.testServerConnection({
        name: server.name,
        serverType: server.serverType,
        ip: server.ip,
        os: server.os,
        cpuCores: server.cpuCores,
        ramGB: server.ramGB,
        storageGB: server.storageGB,
        sshUser: details.sshUser.trim(),
        sshPort: Number(details.sshPort),
        sshKeyReference: details.sshKeyReference.trim(),
      });
      requireServerConnectionSuccess(result);
      markServerConnectionVerified(serverId);
      return result;
    } catch (testError) {
      if (isBackendUnavailable(testError)) {
        throw new Error(SERVER_TEST_BACKEND_UNAVAILABLE_MESSAGE);
      }
      throw testError;
    }
  }, [clearServerConnectionVerification, markServerConnectionVerified]);

  const updateServer = useCallback(async (serverId, server) => {
    clearServerConnectionVerification(serverId);
    const updated = await updateServerRecord(serverId, server);
    setServers((current) => current.map((item) => item.id === serverId ? updated : item));
    return updated;
  }, [clearServerConnectionVerification]);

  const deleteServer = useCallback(async (serverId) => {
    await removeServerRecord(serverId);
    setServers((current) => current.filter((server) => server.id !== serverId));
    clearServerConnectionVerification(serverId);
    setServerMetrics((current) => Object.fromEntries(Object.entries(current).filter(([id]) => id !== serverId)));
    if (!serversRef.current.some((server) => server.id !== serverId && ['Online', 'Healthy', 'Warning'].includes(server.status))) {
      setMetrics(emptyMetrics);
    }
  }, [clearServerConnectionVerification]);

  const addDeployment = useCallback(async (deployment) => {
    const createdRecord = await createDeploymentRecord(deployment);
    const serverName = serversRef.current.find((server) => server.id === createdRecord.serverId)?.name || 'Unassigned';
    const created = { ...createdRecord, serverName };
    setDeployments((current) => [created, ...current]);

    try {
      const operation = await platformService.startDeployment({ ...deployment, deploymentId: created.id });
      const status = getDeploymentStatus(operation);
      if (status) {
        const updatedRecord = await updateDeploymentStatus(created.id, status);
        const updated = { ...created, status: updatedRecord.status };
        setDeployments((current) => current.map((item) => item.id === created.id ? updated : item));
        if (updated.status === 'Failed') throw new Error('The deployment backend reported a failed deployment.');
        return updated;
      }
      return created;
    } catch (operationError) {
      try {
        await updateDeploymentStatus(created.id, 'Failed');
        setDeployments((current) => current.map((item) => item.id === created.id ? { ...item, status: 'Failed' } : item));
      } catch (statusError) {
        throw new Error(`Deployment request failed: ${operationError instanceof Error ? operationError.message : 'Backend error'}. The Supabase record could not be marked failed: ${statusError instanceof Error ? statusError.message : 'database error'}.`);
      }
      throw operationError;
    }
  }, []);

  const updateDeployment = useCallback(async (deploymentId, patch) => {
    const operation = await platformService.updateOperationalDeployment(deploymentId, patch);
    const status = getDeploymentStatus(operation);
    if (!status) throw new Error('The deployment backend did not return an updated status.');
    const updated = await updateDeploymentStatus(deploymentId, status);
    setDeployments((current) => current.map((item) => item.id === deploymentId ? { ...item, status: updated.status } : item));
    return { id: deploymentId, status: updated.status };
  }, []);

  const redeploy = useCallback(async (deploymentId, sourceDeployment) => {
    const id = crypto.randomUUID();
    const createdRecord = await createDeploymentRecord({ ...sourceDeployment, id });
    const serverName = serversRef.current.find((server) => server.id === createdRecord.serverId)?.name || 'Unassigned';
    const created = { ...createdRecord, serverName };
    setDeployments((current) => [created, ...current]);
    try {
      const operation = await platformService.redeploy(deploymentId, { ...sourceDeployment, deploymentId: id });
      const status = getDeploymentStatus(operation);
      if (status) {
        const statusRecord = await updateDeploymentStatus(id, status);
        const updated = { ...created, status: statusRecord.status };
        setDeployments((current) => current.map((item) => item.id === id ? updated : item));
        if (updated.status === 'Failed') throw new Error('The deployment backend reported a failed redeployment.');
        return updated;
      }
      return created;
    } catch (operationError) {
      await updateDeploymentStatus(id, 'Failed');
      setDeployments((current) => current.map((item) => item.id === id ? { ...item, status: 'Failed' } : item));
      throw operationError;
    }
  }, []);

  const deleteDeployment = useCallback(async (deploymentId) => {
    await removeDeploymentRecord(deploymentId);
    setDeployments((current) => current.filter((deployment) => deployment.id !== deploymentId));
  }, []);

  const getDeploymentLogs = useCallback((deploymentId) => platformService.getDeploymentLogs(deploymentId), []);

  const value = useMemo(() => ({
    servers,
    connectionTests,
    deployments,
    metrics,
    serverMetrics,
    activity,
    recommendations,
    lastUpdated,
    paused,
    loading,
    error,
    telemetryError,
    refreshIntervalMs,
    setPaused,
    reload: loadWorkspace,
    refresh,
    addServer,
    markServerConnectionVerified,
    clearServerConnectionVerification,
    testServerConnection,
    updateServer,
    deleteServer,
    addDeployment,
    updateDeployment,
    redeploy,
    deleteDeployment,
    getDeploymentLogs,
  }), [
    servers, connectionTests, deployments, metrics, serverMetrics, activity, recommendations, lastUpdated, paused,
    loading, error, telemetryError, loadWorkspace, refresh, addServer, updateServer, deleteServer,
    markServerConnectionVerified, clearServerConnectionVerification, testServerConnection,
    addDeployment, updateDeployment, redeploy, deleteDeployment, getDeploymentLogs,
  ]);

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}

export function useLiveData() {
  const context = useContext(LiveDataContext);
  if (!context) throw new Error('useLiveData must be used within LiveDataProvider');
  return context;
}
