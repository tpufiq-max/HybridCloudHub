import { Boxes, Cloud, Cpu, HardDrive, MemoryStick, Network, Plus, Rocket, Server, Wifi } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import { DashboardCard, DataTable, LoadingSpinner, PageHeader, PlatformStatus, ResourceProgressBar } from '../components/Ui.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { formatDateTime } from '../utils/formatters.js';

const chartColors = { cpu: '#3b82f6', memory: '#8b5cf6', network: '#22c55e' };
const chartTooltip = {
  contentStyle: { background: '#172033', border: '1px solid #33425a', borderRadius: 8, color: '#e6edf7', fontSize: 10 },
  labelStyle: { color: '#93a2b8' },
};

function average(items, key) {
  const values = items.map((item) => item[key]).filter((value) => value != null && Number.isFinite(Number(value)));
  if (!values.length) return null;
  return Math.round(values.reduce((total, value) => total + Number(value), 0) / values.length);
}

function metricText(value, suffix = '%') {
  return value == null ? 'Unavailable' : `${value}${suffix}`;
}

function makeSeries(values, scale = 'percent') {
  const intervalHours = values.length ? 24 / values.length : 0;
  return values.map((value, index) => ({
    time: index === values.length - 1 ? 'Now' : `${Math.round((values.length - index - 1) * intervalHours)}h ago`,
    value: value == null ? null : Math.round(value * 10) / 10,
    scale,
  }));
}

function MetricChart({ title, description, values, color, unit }) {
  const data = makeSeries(values);
  const latestAvailable = values.length > 0 && values.at(-1) != null;
  return (
    <article className="platform-panel metric-chart-panel">
      <div className="platform-panel-header"><div><h2>{title}</h2><p>{description}</p></div><span className={`metric-live-mark${latestAvailable ? '' : ' unavailable'}`}><i /> {latestAvailable ? 'Latest sample received' : 'Latest sample unavailable'}</span></div>
      {data.some((item) => item.value != null) ? (
        <ResponsiveContainer width="100%" height={166}>
          <AreaChart data={data} margin={{ top: 8, right: 3, bottom: 0, left: -22 }}>
            <defs><linearGradient id={`fill-${title.replace(/\W/g, '').toLowerCase()}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".28" /><stop offset="100%" stopColor={color} stopOpacity=".01" /></linearGradient></defs>
            <CartesianGrid stroke="#29364a" strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey="time" tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} minTickGap={20} />
            <YAxis domain={unit.trim() === '%' ? [0, 100] : [0, 'auto']} tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}${unit.trim() === '%' ? '%' : ''}`} />
            <Tooltip {...chartTooltip} formatter={(value) => [`${value}${unit}`, title]} />
            <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#fill-${title.replace(/\W/g, '').toLowerCase()})`} activeDot={{ r: 4, strokeWidth: 0 }} />
          </AreaChart>
        </ResponsiveContainer>
      ) : <div className="chart-placeholder">Telemetry will appear when the API is connected.</div>}
    </article>
  );
}

export default function Dashboard() {
  const { servers, deployments, metrics, loading, error, paused, refreshIntervalMs } = useLiveData();
  if (loading) return <LoadingSpinner label="Loading your cloud workspace…" />;
  if (error && !servers.length && !deployments.length) return <div className="platform-state platform-error">{error}</div>;

  const localCount = servers.filter((server) => server.serverType === 'Local').length;
  const cloudCount = servers.length - localCount;
  const onlineCount = servers.filter((server) => ['Online', 'Healthy'].includes(server.status)).length;
  const runningCount = deployments.filter((deployment) => deployment.status === 'Running').length;
  const inProgressCount = deployments.filter((deployment) => ['Deploying', 'Building'].includes(deployment.status)).length;
  const distribution = [{ name: 'Local servers', value: localCount }, { name: 'Cloud servers', value: cloudCount }];
  const cpu = average(servers, 'cpu');
  const memory = average(servers, 'memory');
  const storage = average(servers, 'disk');
  const network = average(servers, 'networkMbps');
  const colors = ['#3b82f6', '#8b5cf6'];

  const deploymentColumns = [
    { key: 'application', label: 'Application', render: (row) => <><Link className="platform-table-title platform-table-link" to="/deployment-history">{row.application || row.name}</Link><span className="platform-table-subtitle">{row.id}</span></> },
    { key: 'serverName', label: 'Target server', render: (row) => row.serverName || row.provider || 'Unassigned' },
    { key: 'status', label: 'Status', render: (row) => <PlatformStatus status={row.status} /> },
    { key: 'time', label: 'Deployed', render: (row) => row.time || formatDateTime(row.createdAt) },
    { key: 'action', label: '', render: () => <Link className="platform-table-link" to="/deployment-history">View</Link> },
  ];

  const serverColumns = [
    { key: 'name', label: 'Server', render: (row) => <><Link className="platform-table-title platform-table-link" to={`/servers/${row.id}`}>{row.name}</Link><span className="platform-table-subtitle">{row.ip}</span></> },
    { key: 'serverType', label: 'Type' },
    { key: 'cpu', label: 'CPU', render: (row) => metricText(row.cpu) },
    { key: 'memory', label: 'RAM', render: (row) => metricText(row.memory) },
    { key: 'status', label: 'Status', render: (row) => <PlatformStatus status={row.status} /> },
  ];

  return (
    <section>
      <PageHeader
        eyebrow="Infrastructure overview"
        title="Welcome back, Developer"
        description="Monitor and manage your hybrid cloud infrastructure."
        action={<><Link className="platform-btn" to="/servers/new"><Plus size={15} />Add server</Link><Link className="platform-btn platform-btn-primary" to="/deployments/new"><Rocket size={15} />New deployment</Link></>}
      />

      <div className="platform-grid platform-stats-grid">
        <DashboardCard label="Total servers" value={servers.length} helper="Local + cloud infrastructure" icon={Server} />
        <DashboardCard label="Active servers" value={onlineCount} helper={`${Math.max(0, servers.length - onlineCount)} not reporting online`} icon={Wifi} tone="green" />
        <DashboardCard label="Running applications" value={runningCount} helper={`${inProgressCount} building or deploying`} icon={Boxes} tone="purple" />
        <DashboardCard label="Total deployments" value={deployments.length} helper="Across all environments" icon={Rocket} tone="amber" />
      </div>

      <section className="platform-panel overview-resource-panel">
        <div className="platform-panel-header"><div><h2>Infrastructure overview</h2><p>Current resource utilization across connected servers</p></div><span className={`metric-live-mark${paused ? ' paused' : ''}`}><i /> {paused ? 'Updates paused' : `Updates every ${refreshIntervalMs / 1000} sec`}</span></div>
        <div className="platform-grid platform-resource-grid">
          <div className="platform-resource-tile"><div className="platform-resource-top"><span><Cpu size={13} /> CPU usage</span><strong>{metricText(cpu)}</strong></div><ResourceProgressBar label="Average utilization" value={cpu} displayValue={cpu == null ? 'Unavailable' : undefined} color={cpu > 80 ? 'amber' : 'blue'} /></div>
          <div className="platform-resource-tile"><div className="platform-resource-top"><span><MemoryStick size={13} /> RAM usage</span><strong>{metricText(memory)}</strong></div><ResourceProgressBar label="Average utilization" value={memory} displayValue={memory == null ? 'Unavailable' : undefined} color="purple" /></div>
          <div className="platform-resource-tile"><div className="platform-resource-top"><span><HardDrive size={13} /> Storage usage</span><strong>{metricText(storage)}</strong></div><ResourceProgressBar label="Average utilization" value={storage} displayValue={storage == null ? 'Unavailable' : undefined} color="green" /></div>
          <div className="platform-resource-tile"><div className="platform-resource-top"><span><Network size={13} /> Network usage</span><strong>{metricText(network, ' Mbps')}</strong></div><ResourceProgressBar label="Estimated link utilization" value={network == null ? null : Math.min(100, network / 2.5)} displayValue={network == null ? 'Unavailable' : `${network} Mbps`} color="amber" /></div>
        </div>
      </section>

      <div className="platform-grid platform-dashboard-grid">
        <article className="platform-panel">
          <div className="platform-panel-header"><div><h2>Resource monitoring</h2><p>Recent history supplied by the backend telemetry service</p></div><Link className="platform-table-link" to="/monitoring">Full monitoring →</Link></div>
          <div className="platform-chart-legend">
            <span><i className="platform-chart-dot" style={{ background: chartColors.cpu }} />CPU</span>
            <span><i className="platform-chart-dot" style={{ background: chartColors.memory }} />Memory</span>
            <span><i className="platform-chart-dot" style={{ background: chartColors.network }} />Network (normalized)</span>
          </div>
          <div className="overview-chart">
            {metrics.cpu.some((value) => value != null) ? (
              <ResponsiveContainer width="100%" height={228}>
                <AreaChart data={metrics.cpu.map((value, index) => ({
                  time: index === metrics.cpu.length - 1 ? 'Now' : `${Math.round((metrics.cpu.length - index - 1) * 24 / metrics.cpu.length)}h`,
                  cpu: value,
                  memory: metrics.memory[index],
                  network: metrics.network[index] == null ? null : metrics.network[index] / 2.5,
                }))} margin={{ top: 12, right: 7, bottom: 0, left: -23 }}>
                  <CartesianGrid stroke="#29364a" strokeDasharray="4 5" vertical={false} />
                  <XAxis dataKey="time" tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} minTickGap={24} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#8292a9', fontSize: 8 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${value}%`} />
                  <Tooltip {...chartTooltip} />
                  <Area type="monotone" dataKey="cpu" name="CPU" stroke={chartColors.cpu} fill="#3b82f625" strokeWidth={2} activeDot={{ r: 3 }} />
                  <Area type="monotone" dataKey="memory" name="Memory" stroke={chartColors.memory} fill="#8b5cf615" strokeWidth={2} activeDot={{ r: 3 }} />
                  <Area type="monotone" dataKey="network" name="Network (normalized)" stroke={chartColors.network} fill="#22c55e0c" strokeWidth={2} activeDot={{ r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="chart-placeholder">Telemetry will appear when data is available.</div>}
          </div>
        </article>
        <article className="platform-panel">
          <div className="platform-panel-header"><div><h2>Server distribution</h2><p>Local and cloud resources</p></div><Cloud size={17} color="#8dbaff" /></div>
          {servers.length ? (
            <>
              <div className="distribution-chart">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart><Pie data={distribution} dataKey="value" nameKey="name" innerRadius={51} outerRadius={72} paddingAngle={4} stroke="none">{distribution.map((item, index) => <Cell key={item.name} fill={colors[index]} />)}</Pie><Tooltip {...chartTooltip} /></PieChart>
                </ResponsiveContainer>
                <div className="distribution-center"><strong>{servers.length}</strong><span>servers</span></div>
              </div>
              <div className="distribution-legend"><span><i style={{ background: colors[0] }} />Local servers <strong>{localCount}</strong></span><span><i style={{ background: colors[1] }} />Cloud servers <strong>{cloudCount}</strong></span></div>
            </>
          ) : <div className="chart-placeholder">Add a server to see infrastructure distribution.</div>}
        </article>
      </div>

      <div className="platform-grid platform-monitor-grid">
        <MetricChart title="CPU utilization" description="Average compute usage" values={metrics.cpu} color={chartColors.cpu} unit="%" />
        <MetricChart title="Memory utilization" description="Average memory usage" values={metrics.memory} color={chartColors.memory} unit="%" />
        <MetricChart title="Network traffic" description="Throughput across servers" values={metrics.network} color={chartColors.network} unit=" Mbps" />
      </div>

      <div className="platform-grid platform-data-grid">
        <article className="platform-panel">
          <div className="platform-panel-header"><div><h2>Recent deployments</h2><p>Latest application releases across your infrastructure</p></div><Link className="platform-table-link" to="/deployment-history">View history →</Link></div>
          <DataTable columns={deploymentColumns} rows={deployments.slice(0, 5)} emptyTitle="No deployments yet" emptyDescription="Create your first deployment to see release activity here." />
        </article>
        <article className="platform-panel">
          <div className="platform-panel-header"><div><h2>Server health</h2><p>Connected nodes and resource signals</p></div><Link className="platform-table-link" to="/servers">Manage →</Link></div>
          <DataTable columns={serverColumns} rows={servers.slice(0, 5)} emptyTitle="No servers connected" emptyDescription="Add a local or cloud server to start monitoring resources." />
        </article>
      </div>
    </section>
  );
}
