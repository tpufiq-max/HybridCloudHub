import { CheckCircle2, Cpu, MemoryStick, Rocket, Server, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataTable, ErrorState, LoadingSpinner, PageHeader, PlatformStatus } from '../components/Ui.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { dataMode, platformService } from '../services/platformService.js';
import { buildPreviewReasons } from '../features/recommendations/buildReasons.js';

const initialRequirements = { cpuCores: 2, ramGB: 4, storageGB: 20 };

export default function Recommendations() {
  const { servers, loading: workspaceLoading } = useLiveData();
  const { notify } = useToast();
  const [requirements, setRequirements] = useState(initialRequirements);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const best = results.find((result) => result.recommended);
  const serverInventoryKey = servers.map((server) => server.id).join(',');
  const reasons = best
    ? (Array.isArray(best.reasons) ? best.reasons : buildPreviewReasons(best, requirements))
      .map((reason) => typeof reason === 'string' ? reason : reason.description || reason.message)
      .filter(Boolean)
    : [];

  const analyze = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await platformService.getRecommendations(requirements, servers);
      const list = Array.isArray(response) ? response : response.recommendations;
      if (!Array.isArray(list)) throw new Error('The recommendations API returned an invalid response.');
      setResults(list);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to analyze server capacity.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!workspaceLoading && servers.length) analyze();
  }, [workspaceLoading, serverInventoryKey]);

  const columns = [
    { key: 'serverName', label: 'Server', render: (row) => <><strong className="platform-table-title">{row.serverName}</strong>{row.recommended && <span className="recommended-inline"><CheckCircle2 size={12} />Recommended</span>}</> },
    { key: 'serverType', label: 'Type', render: (row) => <PlatformStatus status={row.serverType} /> },
    { key: 'availableCpu', label: 'Available CPU', render: (row) => `${row.availableCpu} cores` },
    { key: 'availableRam', label: 'Available RAM', render: (row) => `${row.availableRam} GB` },
    { key: 'availableStorage', label: 'Available storage', render: (row) => `${row.availableStorage} GB` },
    { key: 'workload', label: 'Workload', render: (row) => `${row.workload}%` },
    { key: 'score', label: 'Fit score', render: (row) => <div className="recommendation-score"><span><i style={{ width: `${Math.min(100, Math.max(0, row.score))}%` }} /></span><strong>{row.score}%</strong></div> },
  ];

  if (workspaceLoading) return <LoadingSpinner label="Checking server inventory…" />;

  return (
    <section>
      <PageHeader eyebrow="Intelligent placement" title="Server recommendations" description="Compare available capacity before placing your next application." action={<span className={`recommendation-engine-label ${dataMode === 'mock' ? 'preview' : ''}`}><Sparkles size={14} />{dataMode === 'mock' ? 'Preview ranking' : 'Backend recommendations'}</span>} />
      {dataMode === 'mock' && <div className="platform-callout platform-callout-blue">Scores below are calculated from preview server data. In API mode, recommendation decisions and scores come from the backend.</div>}
      <article className="platform-panel requirements-panel">
        <div className="platform-panel-header"><div><h2>Application requirements</h2><p>Set the minimum capacity needed for this workload.</p></div><Server size={17} color="#8dbaff" /></div>
        <div className="requirements-fields">
          <label className="platform-field"><span><Cpu size={13} />CPU cores</span><input className="platform-input" type="number" min="1" value={requirements.cpuCores} onChange={(event) => setRequirements((current) => ({ ...current, cpuCores: Math.max(1, Number(event.target.value) || 1) }))} /></label>
          <label className="platform-field"><span><MemoryStick size={13} />RAM (GB)</span><input className="platform-input" type="number" min="1" value={requirements.ramGB} onChange={(event) => setRequirements((current) => ({ ...current, ramGB: Math.max(1, Number(event.target.value) || 1) }))} /></label>
          <label className="platform-field"><span>Storage (GB)</span><input className="platform-input" type="number" min="1" value={requirements.storageGB} onChange={(event) => setRequirements((current) => ({ ...current, storageGB: Math.max(1, Number(event.target.value) || 1) }))} /></label>
          <button type="button" className="platform-btn platform-btn-primary analyze-button" onClick={analyze} disabled={loading || !servers.length}>{loading ? 'Analyzing…' : 'Analyze capacity'}<Sparkles size={14} /></button>
        </div>
      </article>
      {error && <ErrorState message={error} onRetry={analyze} />}
      {best && (
        <article className="platform-panel recommended-target">
          <div className="recommended-target-icon"><CheckCircle2 size={20} /></div>
          <div className="recommended-target-copy"><span>BEST FIT · {dataMode === 'mock' ? 'PREVIEW' : 'BACKEND'}</span><h2>{best.serverName}</h2><p>Available capacity fits your requirements with a {best.score}% placement score and {best.workload}% current workload.</p></div>
          <div className="recommended-capacity"><span>{best.availableCpu} vCPU available</span><span>{best.availableRam} GB RAM available</span><span>{best.availableStorage} GB storage available</span></div>
          <ul className="recommendation-reasons">{reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
          <Link className="platform-btn platform-btn-primary" to={`/deployments/new?serverId=${encodeURIComponent(best.serverId)}`}><Rocket size={14} />Use this server</Link>
        </article>
      )}
      {!best && results.length > 0 && <div className="platform-callout"><span>No server currently meets all requested minimums.</span><span>Reduce the requirements or connect additional capacity.</span></div>}
      <article className="platform-panel">
        <div className="platform-panel-header"><div><h2>Capacity comparison</h2><p>Available CPU, memory, storage, and current workload</p></div></div>
        {loading ? <LoadingSpinner label="Scoring available servers…" /> : <DataTable columns={columns} rows={results} emptyTitle="No servers available" emptyDescription="Add local or cloud servers to compare resource capacity." />}
      </article>
    </section>
  );
}
