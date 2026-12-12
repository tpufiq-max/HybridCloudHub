import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { advanceMockTelemetry, createMockMetrics, createMockServerMetrics } from '../services/mockData.js';
import { dataMode, platformService } from '../services/platformService.js';
import { useAuth } from './AuthContext.jsx';

const LiveDataContext = createContext(null);
const emptyMetrics = { cpu: [], memory: [], storage: [], network: [] };
const refreshIntervalMs = 5000;

function average(items, key) {
  const values = items.map((item) => Number(item[key])).filter(Number.isFinite);
  return values.length ? values.reduce((total, value) => total + value, 0) / values.length : null;
}

function metricValue(snapshot, key) {
  const value = snapshot?.[key] ?? snapshot?.metrics?.[key];
  const number = Number(Array.isArray(value) ? value.at(-1) : value);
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
        const values = Array.isArray(value) ? value.map(Number).filter(Number.isFinite) : [metricValue(snapshot, key)];
        return values;
      }),
    ]));
    const length = Math.max(0, ...Object.values(historyByKey).flatMap((series) => series.map((item) => item.length)));
    return Object.fromEntries(Object.entries(historyByKey).map(([key, series]) => [
      key,
      Array.from({ length }, (_, index) => {
        const values = series.map((item) => item[index]).filter(Number.isFinite);
        return values.length ? values.reduce((total, value) => total + value, 0) / values.length : 0;
      }),
    ]));
  }
  const values = {
    cpu: average(snapshots.map((item) => ({ value: metricValue(item, 'cpu') })), 'value'),
    memory: average(snapshots.map((item) => ({ value: metricValue(item, 'memory') })), 'value'),
    storage: average(snapshots.map((item) => ({ value: metricValue(item, 'storage') })), 'value'),
    network: average(snapshots.map((item) => ({ value: metricValue(item, 'network') })), 'value'),
  };
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, [...current[key].slice(-23), value]]),
  );
}

function normalizeMonitoring(server, snapshot) {
  return {
    ...server,
    cpu: metricValue(snapshot, 'cpu'),
    memory: metricValue(snapshot, 'memory'),
    disk: metricValue(snapshot, 'storage'),
    networkMbps: metricValue(snapshot, 'network'),
    status: snapshot.status || server.status,
  };
}

function optionalHistory(snapshot, key) {
  const value = snapshot?.[key] ?? snapshot?.metrics?.[key];
  if (value == null) return [];
  if (Array.isArray(value)) return value.map(Number).filter(Number.isFinite);
  const number = Number(value);
  return Number.isFinite(number) ? [number] : [];
}

function mapServerMetrics(servers, snapshots, existing = null) {
  return Object.fromEntries(servers.map((server, index) => {
    const snapshot = snapshots[index];
    const isInitial = existing === null;
    const current = existing?.[server.id] || {};
    const append = (key) => {
      const history = optionalHistory(snapshot, key);
      if (!history.length) return current[key] || [];
      if (isInitial) return history.slice(-24);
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

export function LiveDataProvider({ children }) {
  const { user } = useAuth();
  const [servers, setServers] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [metrics, setMetrics] = useState(emptyMetrics);
  const [serverMetrics, setServerMetrics] = useState({});
  const [activity, setActivity] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const serversRef = useRef(servers);
  const metricsRef = useRef(metrics);
  const serverMetricsRef = useRef(serverMetrics);

  serversRef.current = servers;
  metricsRef.current = metrics;
  serverMetricsRef.current = serverMetrics;

  const loadWorkspace = useCallback(async () => {
    if (dataMode === 'api' && !user) {
      setError('');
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
    setLoading(true);
    setError('');
    try {
      const [serverData, deploymentData] = await Promise.all([
        platformService.getServers(),
        platformService.getDeployments(),
      ]);
      if (dataMode === 'api') {
        const snapshots = await Promise.all(serverData.map((server) => platformService.getMonitoring(server.id)));
        const hydratedServers = serverData.map((server, index) => normalizeMonitoring(server, snapshots[index]));
        setServers(hydratedServers);
        setMetrics(snapshots.length ? appendMetrics(emptyMetrics, snapshots) : emptyMetrics);
        setServerMetrics(mapServerMetrics(serverData, snapshots));
      } else {
        setServers(serverData);
        setMetrics(createMockMetrics(serverData));
        setServerMetrics(createMockServerMetrics(serverData));
        setRecommendations(platformService.getPreviewRecommendations());
      }
      setDeployments(deploymentData);
      setActivity(dataMode === 'mock' ? platformService.getActivity() : []);
      setLastUpdated(new Date());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load platform data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const refresh = useCallback(async () => {
    try {
      if (dataMode === 'api' && !user) return;
      if (dataMode === 'mock') {
        const next = advanceMockTelemetry(serversRef.current, metricsRef.current, serverMetricsRef.current);
        setServers(next.servers);
        setMetrics(next.metrics);
        setServerMetrics(next.serverMetrics);
      } else if (serversRef.current.length > 0) {
        const snapshots = await Promise.all(
          serversRef.current.map((server) => platformService.getMonitoring(server.id)),
        );
        setServers((current) => current.map((server, index) => normalizeMonitoring(server, snapshots[index])));
        setMetrics((current) => appendMetrics(current, snapshots));
        setServerMetrics((current) => mapServerMetrics(serversRef.current, snapshots, current));
      }
      setError('');
      setLastUpdated(new Date());
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Unable to refresh platform telemetry.');
    }
  }, [user]);

  useEffect(() => {
    if (paused || loading) return undefined;
    const timer = window.setInterval(refresh, refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, [paused, loading, refresh]);

  const addServer = useCallback(async (server) => {
    const created = await platformService.addServer(server);
    setServers((current) => [created, ...current]);
    setServerMetrics((current) => ({
      ...current,
      [created.id]: { cpu: [], memory: [], storage: [], network: [], upload: [], download: [], uptime: created.uptime },
    }));
    setActivity((current) => [{
      id: `event-${Date.now()}`,
      title: 'Server connection requested',
      detail: `${created.name} · ${created.serverType}`,
      time: 'just now',
      tone: 'info',
    }, ...current]);
    return created;
  }, []);

  const deleteServer = useCallback(async (serverId) => {
    await platformService.deleteServer(serverId);
    const remaining = serversRef.current.filter((server) => server.id !== serverId);
    setServers(remaining);
    setServerMetrics((current) => Object.fromEntries(Object.entries(current).filter(([id]) => id !== serverId)));
    if (!remaining.some((server) => ['Online', 'Healthy', 'Warning'].includes(server.status))) setMetrics(emptyMetrics);
    setDeployments((current) => current.filter((deployment) => deployment.serverId !== serverId));
  }, []);

  const addDeployment = useCallback(async (deployment) => {
    const created = await platformService.createDeployment(deployment);
    setDeployments((current) => [created, ...current]);
    setActivity((current) => [{
      id: `event-${Date.now()}`,
      title: 'Deployment started',
      detail: `${created.application || created.name} · ${created.serverName}`,
      time: 'just now',
      tone: 'info',
    }, ...current]);
    if (dataMode === 'mock') schedulePreviewDeployment(created, setDeployments, setActivity);
    return created;
  }, []);

  const updateDeployment = useCallback(async (deploymentId, patch) => {
    const updated = await platformService.updateDeployment(deploymentId, patch);
    setDeployments((current) => current.map((item) => item.id === deploymentId ? { ...item, ...updated, ...patch } : item));
    return updated;
  }, []);

  const redeploy = useCallback(async (deploymentId, sourceDeployment) => {
    const created = await platformService.redeploy(deploymentId, sourceDeployment);
    setDeployments((current) => [created, ...current]);
    if (dataMode === 'mock') schedulePreviewDeployment(created, setDeployments, setActivity);
    return created;
  }, []);

  const getDeploymentLogs = useCallback((deploymentId) => platformService.getDeploymentLogs(deploymentId), []);

  const dismissRecommendation = useCallback((id) => {
    setRecommendations((current) => current.filter((item) => item.id !== id));
  }, []);

  const value = useMemo(() => ({
    servers,
    deployments,
    metrics,
    serverMetrics,
    activity,
    recommendations,
    lastUpdated,
    paused,
    loading,
    error,
    dataMode,
    refreshIntervalMs,
    setPaused,
    reload: loadWorkspace,
    refresh,
    addServer,
    deleteServer,
    addDeployment,
    updateDeployment,
    redeploy,
    getDeploymentLogs,
    dismissRecommendation,
  }), [
    servers, deployments, metrics, serverMetrics, activity, recommendations, lastUpdated, paused,
    loading, error, loadWorkspace, refresh, addServer, deleteServer, addDeployment, updateDeployment,
    redeploy, getDeploymentLogs, dismissRecommendation,
  ]);

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}

function schedulePreviewDeployment(deployment, setDeployments, setActivity) {
  window.setTimeout(() => {
    setDeployments((current) => current.map((item) =>
      item.id === deployment.id && item.status !== 'Stopped' ? { ...item, status: 'Deploying' } : item,
    ));
  }, 1200);
  window.setTimeout(() => {
    setDeployments((current) => current.map((item) =>
      item.id === deployment.id && item.status !== 'Stopped' ? { ...item, status: 'Running', duration: '0m 48s' } : item,
    ));
    setActivity((current) => [{
      id: `event-${Date.now()}`,
      title: 'Deployment is running',
      detail: `${deployment.application || deployment.name} · ${deployment.serverName}`,
      time: 'just now',
      tone: 'success',
    }, ...current]);
  }, 3200);
}

export function useLiveData() {
  const context = useContext(LiveDataContext);
  if (!context) throw new Error('useLiveData must be used within LiveDataProvider');
  return context;
}
