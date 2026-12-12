import { Boxes, FileText, Plus, RotateCw, Square, Terminal, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmationDialog, DataTable, DeploymentProgress, LoadingSpinner, Modal, PageHeader, SearchBar } from '../components/Ui.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDateTime } from '../utils/formatters.js';

export default function Deployments() {
  const { deployments, loading, updateDeployment, redeploy, deleteDeployment, getDeploymentLogs } = useLiveData();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [environmentFilter, setEnvironmentFilter] = useState('All environments');
  const [logs, setLogs] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [deploymentToDelete, setDeploymentToDelete] = useState(null);

  const filtered = useMemo(() => deployments.filter((deployment) => {
    const matchesQuery = `${deployment.application || deployment.name} ${deployment.id} ${deployment.serverName || ''}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === 'All statuses' || deployment.status === statusFilter;
    const matchesEnvironment = environmentFilter === 'All environments' || deployment.environment === environmentFilter;
    return matchesQuery && matchesStatus && matchesEnvironment;
  }), [deployments, query, statusFilter, environmentFilter]);

  const openLogs = async (deployment) => {
    setBusyId(deployment.id);
    try {
      const result = await getDeploymentLogs(deployment.id);
      setLogs({ deployment, lines: Array.isArray(result) ? result : result.logs || [] });
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to load deployment logs.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const stop = async (deployment) => {
    setBusyId(deployment.id);
    try {
      await updateDeployment(deployment.id, { status: 'Stopped' });
      notify(`${deployment.application || deployment.name} stopped.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to stop deployment.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const startAgain = async (deployment) => {
    setBusyId(deployment.id);
    try {
      await redeploy(deployment.id, deployment);
      notify(`Redeployment accepted for ${deployment.application || deployment.name}; status will update when FastAPI reports it.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to redeploy application.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const remove = async () => {
    if (!deploymentToDelete) return;
    setBusyId(deploymentToDelete.id);
    try {
      await deleteDeployment(deploymentToDelete.id);
      notify(`${deploymentToDelete.application || deploymentToDelete.name} record deleted.`);
      setDeploymentToDelete(null);
    } catch (deleteError) {
      notify(deleteError instanceof Error ? deleteError.message : 'Unable to delete deployment record.', 'error');
    } finally {
      setBusyId('');
    }
  };

  if (loading) return <LoadingSpinner label="Loading deployments…" />;

  const columns = [
    { key: 'application', label: 'Application', render: (row) => <><strong className="platform-table-title">{row.application || row.name}</strong><span className="platform-table-subtitle">{row.id} · {row.version || 'image deployment'}</span></> },
    { key: 'serverName', label: 'Target server', render: (row) => <><span>{row.serverName || 'Unassigned'}</span><span className="platform-table-subtitle">{row.environment || 'Development'}</span></> },
    { key: 'status', label: 'Status', render: (row) => <DeploymentProgress status={row.status} /> },
    { key: 'time', label: 'Started', render: (row) => row.time || formatDateTime(row.createdAt) },
    { key: 'duration', label: 'Duration', render: (row) => row.duration || '—' },
    { key: 'actions', label: 'Actions', render: (row) => <div className="table-actions"><button type="button" className="platform-btn platform-btn-sm" onClick={() => openLogs(row)} disabled={busyId === row.id}><FileText size={13} />Logs</button>{row.status === 'Running' ? <button type="button" className="platform-icon-button danger-icon" aria-label={`Stop ${row.application || row.name}`} onClick={() => stop(row)} disabled={busyId === row.id}><Square size={13} /></button> : <button type="button" className="platform-icon-button" aria-label={`Redeploy ${row.application || row.name}`} onClick={() => startAgain(row)} disabled={busyId === row.id}><RotateCw size={14} /></button>}<button type="button" className="platform-icon-button danger-icon" aria-label={`Delete ${row.application || row.name} record`} onClick={() => setDeploymentToDelete(row)} disabled={busyId === row.id}><Trash2 size={14} /></button></div> },
  ];

  return (
    <section>
      <PageHeader eyebrow="Release management" title="Deployments" description="Create, track, and operate application releases across your hybrid infrastructure." action={<Link className="platform-btn platform-btn-primary" to="/deployments/new"><Plus size={15} />New deployment</Link>} />
      <div className="platform-callout" role="status">Build, stop, redeploy, and log operations require the authenticated FastAPI backend. Supabase deployment records remain available if the backend is offline.</div>
      <div className="platform-grid platform-stats-grid deployment-summary-grid">
        <div className="platform-stat-card"><div className="platform-stat-heading">Total deployments <Boxes size={15} /></div><strong className="platform-stat-value">{deployments.length}</strong><span className="platform-stat-helper">In this workspace</span></div>
        <div className="platform-stat-card tone-green"><div className="platform-stat-heading">Running <span className="platform-connection-dot" /></div><strong className="platform-stat-value">{deployments.filter((item) => item.status === 'Running').length}</strong><span className="platform-stat-helper">Healthy releases</span></div>
        <div className="platform-stat-card tone-amber"><div className="platform-stat-heading">In progress <RotateCw size={15} /></div><strong className="platform-stat-value">{deployments.filter((item) => ['Building', 'Deploying', 'Pending'].includes(item.status)).length}</strong><span className="platform-stat-helper">Building or deploying</span></div>
        <div className="platform-stat-card tone-purple"><div className="platform-stat-heading">Environments <Terminal size={15} /></div><strong className="platform-stat-value">{new Set(deployments.map((item) => item.environment).filter(Boolean)).size}</strong><span className="platform-stat-helper">Currently in use</span></div>
      </div>
      <article className="platform-panel">
        <div className="platform-panel-header"><div><h2>Application releases</h2><p>Search and manage recent deployment activity</p></div><Link className="platform-table-link" to="/deployment-history">Full history →</Link></div>
        <div className="platform-toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search app, deployment ID or server…" label="Search deployments" />
          <select className="platform-select toolbar-select" aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option>{['Pending', 'Building', 'Deploying', 'Running', 'Failed', 'Stopped'].map((status) => <option key={status}>{status}</option>)}</select>
          <select className="platform-select toolbar-select" aria-label="Filter by environment" value={environmentFilter} onChange={(event) => setEnvironmentFilter(event.target.value)}><option>All environments</option>{[...new Set(deployments.map((item) => item.environment).filter(Boolean))].map((environment) => <option key={environment}>{environment}</option>)}</select>
        </div>
        <DataTable columns={columns} rows={filtered} emptyTitle="No deployments match" emptyDescription="Adjust the search and filters, or create a new application deployment." />
      </article>
      <Modal open={Boolean(logs)} title={`Logs · ${logs?.deployment.application || logs?.deployment.name || ''}`} description={`${logs?.deployment.id || ''} · ${logs?.deployment.serverName || 'Target not assigned'}`} onClose={() => setLogs(null)} wide>
        <div className="deployment-log-viewer">
          {(logs?.lines || []).map((line, index) => <div className="deployment-log-line" key={`${line.time || index}-${index}`}><time>{line.time}</time><strong className={`log-level-${(line.level || 'info').toLowerCase()}`}>{line.level || 'INFO'}</strong><span>{line.message}</span></div>)}
          {!logs?.lines?.length && <div className="chart-placeholder">No log output was returned.</div>}
        </div>
      </Modal>
      <ConfirmationDialog open={Boolean(deploymentToDelete)} title="Delete deployment record?" description={`This removes ${deploymentToDelete?.application || deploymentToDelete?.name} from your Supabase history. It does not stop or remove the deployed application.`} confirmLabel={busyId ? 'Deleting…' : 'Delete record'} destructive confirmDisabled={Boolean(busyId)} onCancel={() => !busyId && setDeploymentToDelete(null)} onConfirm={remove} />
    </section>
  );
}
