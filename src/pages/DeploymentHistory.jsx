import { FileText, RotateCw, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmationDialog, DataTable, DeploymentProgress, LoadingSpinner, Modal, PageHeader, SearchBar } from '../components/Ui.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDateTime } from '../utils/formatters.js';

export default function DeploymentHistory() {
  const { deployments, loading, getDeploymentLogs, redeploy, deleteDeployment } = useLiveData();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [sortBy, setSortBy] = useState('newest');
  const [logs, setLogs] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [deploymentToDelete, setDeploymentToDelete] = useState(null);

  const rows = useMemo(() => {
    const filtered = deployments.filter((item) => {
      const text = `${item.application || item.name} ${item.id} ${item.serverName || ''}`.toLowerCase();
      return text.includes(query.toLowerCase()) && (status === 'All statuses' || item.status === status);
    });
    return filtered.sort((left, right) => {
      if (sortBy === 'oldest') return new Date(left.createdAt || 0) - new Date(right.createdAt || 0);
      if (sortBy === 'application') return (left.application || left.name).localeCompare(right.application || right.name);
      if (sortBy === 'status') return left.status.localeCompare(right.status);
      return new Date(right.createdAt || 0) - new Date(left.createdAt || 0);
    });
  }, [deployments, query, sortBy, status]);

  const showLogs = async (deployment) => {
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

  const runAgain = async (deployment) => {
    setBusyId(deployment.id);
    try {
      await redeploy(deployment.id, deployment);
      notify(`Redeployment accepted for ${deployment.application || deployment.name}; status will update when FastAPI reports it.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to redeploy this application.', 'error');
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

  if (loading) return <LoadingSpinner label="Loading deployment history…" />;

  const columns = [
    { key: 'application', label: 'Application', render: (row) => <><strong className="platform-table-title">{row.application || row.name}</strong><span className="platform-table-subtitle">{row.version || 'Container deployment'}</span></> },
    { key: 'id', label: 'Deployment ID', render: (row) => <code>{row.id}</code> },
    { key: 'serverName', label: 'Target server', render: (row) => <><span>{row.serverName || 'Unassigned'}</span><span className="platform-table-subtitle">{row.provider || row.environment}</span></> },
    { key: 'createdAt', label: 'Deployment date', render: (row) => row.createdAt ? formatDateTime(row.createdAt) : row.time || '—' },
    { key: 'status', label: 'Status', render: (row) => <DeploymentProgress status={row.status} /> },
    { key: 'duration', label: 'Duration', render: (row) => row.duration || '—' },
    { key: 'actions', label: 'Actions', render: (row) => <div className="table-actions"><button type="button" className="platform-btn platform-btn-sm" onClick={() => showLogs(row)} disabled={busyId === row.id}><FileText size={13} />Logs</button><button type="button" className="platform-icon-button" aria-label={`Redeploy ${row.application || row.name}`} onClick={() => runAgain(row)} disabled={busyId === row.id}><RotateCw size={14} /></button><button type="button" className="platform-icon-button danger-icon" aria-label={`Delete ${row.application || row.name} record`} onClick={() => setDeploymentToDelete(row)} disabled={busyId === row.id}><Trash2 size={14} /></button></div> },
  ];

  return (
    <section>
      <PageHeader eyebrow="Release management" title="Deployment history" description="Search past releases, inspect output, and redeploy an application." action={<Link className="platform-btn platform-btn-primary" to="/deployments/new"><RotateCw size={14} />New deployment</Link>} />
      <article className="platform-panel">
        <div className="platform-panel-header"><div><h2>All deployments</h2><p>{deployments.length} releases recorded in this workspace</p></div><Search size={16} color="#8292a9" /></div>
        <div className="platform-toolbar">
          <SearchBar value={query} onChange={setQuery} placeholder="Search app, deployment ID or server…" label="Search deployment history" />
          <select className="platform-select toolbar-select" aria-label="Filter deployment status" value={status} onChange={(event) => setStatus(event.target.value)}><option>All statuses</option>{['Pending', 'Building', 'Deploying', 'Running', 'Failed', 'Stopped'].map((item) => <option key={item}>{item}</option>)}</select>
          <select className="platform-select toolbar-select" aria-label="Sort deployment history" value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="application">Application name</option><option value="status">Status</option></select>
        </div>
        <DataTable columns={columns} rows={rows} emptyTitle="No deployment history" emptyDescription="Your deployment records will appear here after you deploy an application." />
      </article>
      <Modal open={Boolean(logs)} title={`Logs · ${logs?.deployment.application || logs?.deployment.name || ''}`} description={logs?.deployment.id} onClose={() => setLogs(null)} wide>
        <div className="deployment-log-viewer">{(logs?.lines || []).map((line, index) => <div className="deployment-log-line" key={`${line.time || index}-${index}`}><time>{line.time}</time><strong>{line.level || 'INFO'}</strong><span>{line.message}</span></div>)}{!logs?.lines?.length && <div className="chart-placeholder">No log output was returned.</div>}</div>
      </Modal>
      <ConfirmationDialog open={Boolean(deploymentToDelete)} title="Delete deployment record?" description={`This removes ${deploymentToDelete?.application || deploymentToDelete?.name} from your Supabase history. It does not stop or remove the deployed application.`} confirmLabel={busyId ? 'Deleting…' : 'Delete record'} destructive confirmDisabled={Boolean(busyId)} onCancel={() => !busyId && setDeploymentToDelete(null)} onConfirm={remove} />
    </section>
  );
}
