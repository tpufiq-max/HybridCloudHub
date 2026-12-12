import { Activity, ArrowLeft, Cpu, HardDrive, MemoryStick, Network, Server, Wifi } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link, useParams } from 'react-router-dom';
import { LoadingSpinner, PageHeader, PlatformStatus, ResourceProgressBar } from '../components/Ui.jsx';
import ServerConnectionTestDialog from '../components/ServerConnectionTestDialog.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const tooltipStyle = { contentStyle: { background: '#172033', border: '1px solid #33425a', borderRadius: 8, color: '#e6edf7', fontSize: 10 } };

export default function ServerDetails() {
  const { serverId } = useParams();
  const { servers, connectionTests, deployments, serverMetrics, loading, testServerConnection } = useLiveData();
  const { notify } = useToast();
  const [testingServer, setTestingServer] = useState(false);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const server = servers.find((item) => item.id === serverId);
  const history = serverMetrics[serverId];
  const chartData = useMemo(() => {
    const length = Math.max(history?.cpu?.length || 0, history?.memory?.length || 0, history?.storage?.length || 0);
    return Array.from({ length }, (_, index) => ({
      sample: index + 1,
      cpu: history?.cpu?.[index],
      memory: history?.memory?.[index],
      storage: history?.storage?.[index],
    }));
  }, [history]);

  if (loading) return <LoadingSpinner label="Loading server details…" />;
  if (!server) return (
    <section className="platform-panel platform-empty">
      <span className="platform-empty-icon"><Server size={20} /></span><h3>Server not found</h3><p>This server may have been removed or is not available in the current workspace.</p><Link className="platform-btn platform-btn-primary" to="/servers"><ArrowLeft size={14} />Back to servers</Link>
    </section>
  );

  const applications = deployments.filter((deployment) => deployment.serverId === server.id);
  const status = connectionTests[server.id] ? 'Connected' : server.status;

  const testConnection = async (details) => {
    setTestingServer(true);
    try {
      const result = await testServerConnection(server.id, details);
      notify(result?.message || `${server.name} connection verified by FastAPI.`);
      setTestDialogOpen(false);
    } finally {
      setTestingServer(false);
    }
  };

  return (
    <section>
      <PageHeader eyebrow="Infrastructure / Server details" title={server.name} description={`${server.serverType} · ${server.provider} · ${server.region}`} action={<><button className="platform-btn" type="button" onClick={() => setTestDialogOpen(true)} disabled={testingServer}><Wifi size={14} />Test connection</button><Link className="platform-btn" to={`/servers/${server.id}/edit`}>Edit server</Link><Link className="platform-btn" to="/servers"><ArrowLeft size={14} />All servers</Link></>} />
      <div className="platform-panel server-detail-summary">
        <div className="server-detail-identity"><span className="server-card-icon"><Server size={20} /></span><div><h2>{server.name}</h2><p>{server.ip} · {server.os}</p></div></div>
        <PlatformStatus status={status} />
      </div>
      {status === 'Disconnected'
        ? <div className="platform-callout platform-callout-blue server-status-explanation" role="status">Server information saved. Connection has not been verified.</div>
        : connectionTests[server.id] && <div className="platform-callout platform-callout-green server-status-explanation" role="status">FastAPI verified this connection during the current session. The Supabase inventory status remains unchanged.</div>}
      <div className="platform-grid platform-stats-grid detail-stats-grid">
        <div className="platform-panel detail-resource"><div className="detail-resource-title"><Cpu size={15} />CPU utilization</div><strong>{server.cpu == null ? 'Unavailable' : `${server.cpu}%`}</strong><ResourceProgressBar label={`${server.cpuCores} vCPU cores`} value={server.cpu} displayValue={server.cpu == null ? 'Unavailable' : undefined} color="blue" /></div>
        <div className="platform-panel detail-resource"><div className="detail-resource-title"><MemoryStick size={15} />RAM utilization</div><strong>{server.memory == null ? 'Unavailable' : `${server.memory}%`}</strong><ResourceProgressBar label={`${server.ramGB} GB total`} value={server.memory} displayValue={server.memory == null ? 'Unavailable' : undefined} color="purple" /></div>
        <div className="platform-panel detail-resource"><div className="detail-resource-title"><HardDrive size={15} />Storage utilization</div><strong>{server.disk == null ? 'Unavailable' : `${server.disk}%`}</strong><ResourceProgressBar label={`${server.storageGB} GB total`} value={server.disk} displayValue={server.disk == null ? 'Unavailable' : undefined} color="green" /></div>
        <div className="platform-panel detail-resource"><div className="detail-resource-title"><Network size={15} />Network</div><strong>{server.networkMbps == null ? 'Unavailable' : <>{server.networkMbps} <small>Mbps</small></>}</strong><span className="platform-stat-helper">Requires backend telemetry</span></div>
      </div>
      <div className="platform-grid platform-server-detail-grid">
        <article className="platform-panel">
          <div className="platform-panel-header"><div><h2>Resource history</h2><p>Recent CPU, memory, and storage measurements</p></div><span className="metric-live-mark"><i /> Backend telemetry</span></div>
          {chartData.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData} margin={{ top: 10, right: 12, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="detail-cpu" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity=".25" /><stop offset="100%" stopColor="#3b82f6" stopOpacity="0" /></linearGradient>
                  <linearGradient id="detail-memory" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity=".2" /><stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" /></linearGradient>
                </defs>
                <CartesianGrid stroke="#29364a" strokeDasharray="4 5" vertical={false} />
                <XAxis dataKey="sample" tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
                <Tooltip {...tooltipStyle} formatter={(value, name) => [`${value}%`, name]} />
                <Area type="monotone" dataKey="cpu" name="CPU" stroke="#3b82f6" fill="url(#detail-cpu)" strokeWidth={2} connectNulls />
                <Area type="monotone" dataKey="memory" name="Memory" stroke="#8b5cf6" fill="url(#detail-memory)" strokeWidth={2} connectNulls />
                <Area type="monotone" dataKey="storage" name="Storage" stroke="#22c55e" fill="transparent" strokeWidth={2} connectNulls />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="chart-placeholder">No server telemetry history is available yet.</div>}
        </article>
        <article className="platform-panel">
          <div className="platform-panel-header"><div><h2>System information</h2><p>Registered host configuration</p></div><Activity size={16} color="#8dbaff" /></div>
          <dl className="server-info-list">
            <div><dt>Server type</dt><dd>{server.serverType}</dd></div><div><dt>Provider</dt><dd>{server.provider}</dd></div>
            <div><dt>Operating system</dt><dd>{server.os}</dd></div><div><dt>IP address</dt><dd>{server.ip}</dd></div>
            <div><dt>CPU cores</dt><dd>{server.cpuCores} vCPU</dd></div><div><dt>Total RAM</dt><dd>{server.ramGB} GB</dd></div>
            <div><dt>Storage</dt><dd>{server.storageGB} GB</dd></div><div><dt>Uptime</dt><dd>{history?.uptime || server.uptime || 'Unavailable'}</dd></div>
          </dl>
        </article>
        <article className="platform-panel">
          <div className="platform-panel-header"><div><h2>Running applications</h2><p>Workloads assigned to this server</p></div><Link className="platform-table-link" to="/deployments/new">Deploy app →</Link></div>
          {applications.length ? <div className="platform-server-list">{applications.map((application) => <div className="platform-server-row" key={application.id}><span className="server-card-icon"><Activity size={14} /></span><div className="platform-server-name"><strong>{application.application || application.name}</strong><small>{application.version} · {application.environment}</small></div><PlatformStatus status={application.status} /></div>)}</div> : <div className="chart-placeholder">No deployments are assigned to this server.</div>}
        </article>
      </div>
      <ServerConnectionTestDialog
        server={server}
        open={testDialogOpen}
        onClose={() => setTestDialogOpen(false)}
        onTest={testConnection}
      />
    </section>
  );
}
