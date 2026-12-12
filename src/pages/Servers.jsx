import { AlertTriangle, Plus, Server, HardDrive } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmationDialog, ErrorState, LoadingSpinner, PageHeader, SearchBar } from '../components/Ui.jsx';
import ServerConnectionTestDialog from '../components/ServerConnectionTestDialog.jsx';
import ServerCard from '../components/ServerCard.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Servers() {
  const { servers, connectionTests, loading, error, deleteServer, reload, testServerConnection } = useLiveData();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [serverToDelete, setServerToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [serverToTest, setServerToTest] = useState(null);

  const statusFor = (server) => connectionTests[server.id] ? 'Connected' : server.status;

  const filtered = useMemo(() => servers.filter((server) => {
    const matchesText = `${server.name} ${server.region} ${server.id} ${server.ip} ${server.provider}`.toLowerCase().includes(query.toLowerCase());
    const matchesType = typeFilter === 'All types' || server.serverType === typeFilter;
    const matchesStatus = statusFilter === 'All statuses' || statusFor(server) === statusFilter;
    return matchesText && matchesType && matchesStatus;
  }), [servers, connectionTests, query, typeFilter, statusFilter]);

  const confirmDelete = async () => {
    if (!serverToDelete) return;
    setDeleting(true);
    try {
      await deleteServer(serverToDelete.id);
      notify(`${serverToDelete.name} removed from the workspace.`);
      setServerToDelete(null);
    } catch (deleteError) {
      notify(deleteError instanceof Error ? deleteError.message : 'Unable to remove the server.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading servers…" />;
  if (error && !servers.length) return <ErrorState message={error} onRetry={reload} />;

  return (
    <section>
      <PageHeader eyebrow="Infrastructure" title="Servers" description={`${servers.length} local and cloud servers in this workspace.`} action={<Link className="platform-btn platform-btn-primary" to="/servers/new"><Plus size={15} />Add server</Link>} />
      <div className="platform-stats-grid platform-grid server-summary-grid">
        <div className="platform-stat-card"><div className="platform-stat-heading">Total servers <Server size={15} /></div><strong className="platform-stat-value">{servers.length}</strong><span className="platform-stat-helper">Across all environments</span></div>
        <div className="platform-stat-card tone-green"><div className="platform-stat-heading">Connected <span className="platform-connection-dot" /></div><strong className="platform-stat-value">{servers.filter((server) => ['Connected', 'Online', 'Healthy'].includes(statusFor(server))).length}</strong><span className="platform-stat-helper">Verified by FastAPI or server agent</span></div>
        <div className="platform-stat-card tone-amber"><div className="platform-stat-heading">Needs attention <AlertTriangle size={15} /></div><strong className="platform-stat-value">{servers.filter((server) => ['Warning', 'Disconnected', 'Offline'].includes(statusFor(server))).length}</strong><span className="platform-stat-helper">Review connection status</span></div>
        <div className="platform-stat-card tone-purple"><div className="platform-stat-heading">Cloud / local <HardDrive size={15} /></div><strong className="platform-stat-value">{servers.filter((server) => server.serverType === 'Cloud').length} / {servers.filter((server) => server.serverType === 'Local').length}</strong><span className="platform-stat-helper">Hybrid infrastructure</span></div>
      </div>
      <div className="platform-toolbar server-toolbar">
        <SearchBar value={query} onChange={setQuery} placeholder="Search by name, IP, provider…" label="Search servers" />
        <div className="platform-pill-tabs" aria-label="Filter by server type">
          {['All types', 'Local', 'Cloud'].map((type) => <button key={type} type="button" className={typeFilter === type ? 'active' : ''} onClick={() => setTypeFilter(type)}>{type}</button>)}
        </div>
        <select className="platform-select status-filter" aria-label="Filter by connection status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option>All statuses</option><option>Connected</option><option>Healthy</option><option>Warning</option><option>Disconnected</option><option>Pending</option>
        </select>
      </div>
      {filtered.length ? (
        <div className="platform-grid server-card-grid">
          {filtered.map((server) => <ServerCard server={server} status={statusFor(server)} verifiedThisSession={Boolean(connectionTests[server.id])} onDelete={setServerToDelete} onTestConnection={setServerToTest} key={server.id} />)}
        </div>
      ) : <div className="platform-panel platform-empty"><span className="platform-empty-icon"><Server size={20} /></span><h3>No matching servers</h3><p>Change your search or filters, or add a server to this workspace.</p><Link className="platform-btn platform-btn-primary" to="/servers/new"><Plus size={14} />Add server</Link></div>}
      <ConfirmationDialog open={Boolean(serverToDelete)} title="Remove server record?" description={`This deletes ${serverToDelete?.name} from your Supabase workspace. It does not shut down the actual host.`} confirmLabel={deleting ? 'Removing…' : 'Remove server'} destructive confirmDisabled={deleting} onCancel={() => !deleting && setServerToDelete(null)} onConfirm={confirmDelete} />
      <ServerConnectionTestDialog
        server={serverToTest}
        open={Boolean(serverToTest)}
        onClose={() => setServerToTest(null)}
        onTest={(details) => testServerConnection(serverToTest.id, details)}
      />
    </section>
  );
}
