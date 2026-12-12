import { Activity, ArrowDownToLine, ArrowUpFromLine, Cpu, HardDrive, MemoryStick, Network } from 'lucide-react';
import { useMemo, useState } from 'react';
import { LoadingSpinner, PageHeader, PlatformStatus, ResourceProgressBar } from '../components/Ui.jsx';
import ResourceChart from '../components/ResourceChart.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { aggregateMetric } from '../features/monitoring/aggregateMetric.js';
import { formatPercent } from '../utils/formatters.js';

export default function Monitoring() {
  const { servers, deployments, serverMetrics, loading, dataMode, refreshIntervalMs, paused } = useLiveData();
  const [serverFilter, setServerFilter] = useState('all');
  const [range, setRange] = useState('24');
  const selectedServers = serverFilter === 'all' ? servers : servers.filter((server) => server.id === serverFilter);
  const hasSelection = selectedServers.length > 0;
  const metrics = useMemo(() => {
    const all = {
      cpu: aggregateMetric(serverMetrics, selectedServers, 'cpu'),
      memory: aggregateMetric(serverMetrics, selectedServers, 'memory'),
      storage: aggregateMetric(serverMetrics, selectedServers, 'storage'),
      network: aggregateMetric(serverMetrics, selectedServers, 'network', true),
      upload: aggregateMetric(serverMetrics, selectedServers, 'upload', true),
      download: aggregateMetric(serverMetrics, selectedServers, 'download', true),
    };
    const maxPoints = range === '1' ? 1 : range === '6' ? 6 : 24;
    return Object.fromEntries(Object.entries(all).map(([key, values]) => [key, values.slice(-maxPoints)]));
  }, [serverMetrics, selectedServers, range]);

  if (loading) return <LoadingSpinner label="Loading monitoring data…" />;

  const current = (values) => values.length ? Math.round(values.at(-1)) : '—';
  const currentServer = selectedServers.length === 1 ? selectedServers[0] : null;
  const apps = deployments.filter((deployment) => (!currentServer || deployment.serverId === currentServer.id));
  const uptime = currentServer ? serverMetrics[currentServer.id]?.uptime || currentServer.uptime : '—';

  return (
    <section>
      <PageHeader eyebrow="Observability" title="Monitoring" description="Track resource utilization, network throughput, and application health." action={<div className="monitoring-controls">
        <select className="platform-select" aria-label="Filter monitoring by server" value={serverFilter} onChange={(event) => setServerFilter(event.target.value)}><option value="all">All servers</option>{servers.map((server) => <option value={server.id} key={server.id}>{server.name}</option>)}</select>
        <select className="platform-select" aria-label="Select monitoring time range" value={range} onChange={(event) => setRange(event.target.value)}><option value="1">Latest sample</option><option value="6">Last 6 samples</option><option value="24">Last 24 samples</option></select>
      </div>} />
      {dataMode === 'mock' && <div className="platform-callout">Preview telemetry is simulated{paused ? ' and currently paused' : ` and refreshes about every ${refreshIntervalMs / 1000} seconds`}. It does not represent actual server measurements.</div>}
      {!hasSelection ? <div className="platform-panel platform-empty"><span className="platform-empty-icon"><Activity size={20} /></span><h3>No monitoring sources</h3><p>Connect a server to start collecting resource metrics.</p></div> : (
        <>
          <div className="platform-grid platform-stats-grid monitoring-summary-grid">
            <div className="platform-stat-card"><div className="platform-stat-heading"><Cpu size={15} />CPU utilization</div><strong className="platform-stat-value">{formatPercent(current(metrics.cpu))}</strong><span className="platform-stat-helper">Average across selection</span></div>
            <div className="platform-stat-card tone-purple"><div className="platform-stat-heading"><MemoryStick size={15} />Memory usage</div><strong className="platform-stat-value">{formatPercent(current(metrics.memory))}</strong><span className="platform-stat-helper">Average across selection</span></div>
            <div className="platform-stat-card tone-green"><div className="platform-stat-heading"><HardDrive size={15} />Storage utilization</div><strong className="platform-stat-value">{formatPercent(current(metrics.storage))}</strong><span className="platform-stat-helper">Average across selection</span></div>
            <div className="platform-stat-card tone-amber"><div className="platform-stat-heading"><Network size={15} />Network throughput</div><strong className="platform-stat-value">{current(metrics.network)} <small>Mbps</small></strong><span className="platform-stat-helper">Aggregate throughput</span></div>
          </div>
          <div className="platform-grid platform-monitoring-grid">
            <ResourceChart title="CPU utilization" description="Recent processor usage" series={{ CPU: metrics.cpu }} unit="%" colors={['#3b82f6']} domain={[0, 100]} />
            <ResourceChart title="Memory usage" description="Recent RAM utilization" series={{ Memory: metrics.memory }} unit="%" colors={['#8b5cf6']} domain={[0, 100]} />
            <ResourceChart title="Storage utilization" description="Recent disk usage" series={{ Storage: metrics.storage }} unit="%" colors={['#22c55e']} domain={[0, 100]} />
            <ResourceChart title="Network traffic" description="Inbound and outbound throughput" series={{ Upload: metrics.upload, Download: metrics.download }} unit=" Mbps" colors={['#3b82f6', '#22c55e']} />
          </div>
          <div className="platform-grid platform-monitor-bottom">
            <article className="platform-panel">
              <div className="platform-panel-header"><div><h2>Server uptime</h2><p>{currentServer ? currentServer.name : 'Select one server to view its uptime'}</p></div><Activity size={16} color="#7ae0a6" /></div>
              <strong className="uptime-value">{uptime}</strong>
              {currentServer && <div className="uptime-resource-bars"><ResourceProgressBar label="CPU" value={currentServer.cpu} color="blue" /><ResourceProgressBar label="Memory" value={currentServer.memory} color="purple" /><ResourceProgressBar label="Storage" value={currentServer.disk} color="green" /></div>}
            </article>
            <article className="platform-panel">
              <div className="platform-panel-header"><div><h2>Application status</h2><p>Deployments across selected servers</p></div></div>
              {apps.length ? <div className="platform-server-list">{apps.map((app) => <div className="platform-server-row" key={app.id}><span className="server-card-icon"><Activity size={14} /></span><div className="platform-server-name"><strong>{app.application || app.name}</strong><small>{app.serverName || app.provider} · {app.environment}</small></div><PlatformStatus status={app.status} /></div>)}</div> : <div className="chart-placeholder">No applications are deployed to this selection.</div>}
            </article>
          </div>
          <p className="monitoring-source-note"><ArrowUpFromLine size={12} /> Upload <strong>{metrics.upload.length ? `${current(metrics.upload)} Mbps` : 'Unavailable'}</strong><ArrowDownToLine size={12} /> Download <strong>{metrics.download.length ? `${current(metrics.download)} Mbps` : 'Unavailable'}</strong> · {selectedServers.length} server{selectedServers.length === 1 ? '' : 's'} selected</p>
        </>
      )}
    </section>
  );
}
