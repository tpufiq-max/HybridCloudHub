import { ArrowLeft, Box, CloudUpload, GitBranch, Info, Rocket, Server } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LoadingSpinner, PageHeader } from '../components/Ui.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { parseEnvironmentVariables, validateDeploymentForm } from '../features/deployments/validation.js';

const initialForm = {
  name: '',
  sourceType: 'git',
  gitUrl: '',
  dockerImage: '',
  dockerfilePath: './Dockerfile',
  environment: 'Staging',
  serverId: '',
  port: '8080',
  branch: 'main',
  requirements: { cpuCores: '2', ramGB: '4', storageGB: '20' },
  environmentText: '',
};

export default function NewDeployment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { servers, loading, addDeployment } = useLiveData();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [archive, setArchive] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!form.serverId && servers.length) {
      const requestedServer = servers.find((server) => server.id === searchParams.get('serverId') && server.status === 'Online');
      const availableServer = servers.find((server) => server.status === 'Online');
      setForm((current) => ({ ...current, serverId: requestedServer?.id || availableServer?.id || '' }));
    }
  }, [servers, form.serverId, searchParams]);

  const validate = () => {
    const next = validateDeploymentForm(form, archive, servers);
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const selectedServer = servers.find((server) => server.id === form.serverId);
      await addDeployment({
        name: form.name.trim(),
        application: form.name.trim(),
        serverId: form.serverId,
        serverName: selectedServer?.name || 'Unassigned',
        environment: form.environment,
        version: form.sourceType === 'image' ? form.dockerImage.trim() : form.branch,
        sourceType: form.sourceType,
        gitUrl: form.sourceType === 'git' ? form.gitUrl.trim() : undefined,
        branch: form.branch,
        dockerImage: form.sourceType === 'image' ? form.dockerImage.trim() : undefined,
        dockerfilePath: form.sourceType === 'git' ? form.dockerfilePath.trim() : undefined,
        archive: form.sourceType === 'upload' ? archive : undefined,
        port: Number(form.port),
        requirements: Object.fromEntries(Object.entries(form.requirements).map(([key, value]) => [key, Number(value)])),
        environmentVariables: parseEnvironmentVariables(form.environmentText),
      });
      notify('Deployment queued. Build and deployment status will update in the release view.');
      setForm(initialForm);
      setArchive(null);
      navigate('/deployments');
    } catch (deploymentError) {
      notify(deploymentError instanceof Error ? deploymentError.message : 'Unable to start deployment.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing deployment workspace…" />;

  return (
    <section>
      <PageHeader eyebrow="Release management / New deployment" title="Deploy an application" description="Build a containerized workload and select a target from your connected infrastructure." action={<Link className="platform-btn" to="/deployments"><ArrowLeft size={14} />Cancel</Link>} />
      {servers.length === 0 && <div className="platform-callout"><Info size={15} /><span>No servers are connected. Add a server before creating a deployment.</span><Link className="platform-table-link" to="/servers/new">Add server →</Link></div>}
      <form className="platform-panel platform-form-panel deployment-form" onSubmit={submit}>
        <div className="platform-form-section-heading"><span className="form-section-icon"><Box size={16} /></span><div><h2>Application source</h2><p>Choose how to provide the code or container image.</p></div></div>
        <label className="platform-field"><span>Application name *</span><input className="platform-input" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="payments-api" required />{errors.name && <small className="platform-field-error">{errors.name}</small>}</label>
        <div className="platform-pill-tabs source-tabs" aria-label="Application source type">
          {[['git', 'Git repository', GitBranch], ['image', 'Docker image', Box], ['upload', 'Upload archive', CloudUpload]].map(([value, label, Icon]) => <button key={value} type="button" className={form.sourceType === value ? 'active' : ''} onClick={() => setForm((current) => ({ ...current, sourceType: value }))}><Icon size={13} />{label}</button>)}
        </div>
        {form.sourceType === 'git' && <div className="platform-form-grid">
          <label className="platform-field"><span>Git repository URL *</span><input className="platform-input" value={form.gitUrl} onChange={(event) => setForm((current) => ({ ...current, gitUrl: event.target.value }))} placeholder="https://github.com/acme/payments-api.git" autoComplete="url" required />{errors.gitUrl && <small className="platform-field-error">{errors.gitUrl}</small>}</label>
          <label className="platform-field"><span>Branch</span><input className="platform-input" value={form.branch} onChange={(event) => setForm((current) => ({ ...current, branch: event.target.value }))} placeholder="main" /></label>
          <label className="platform-field"><span>Dockerfile path</span><input className="platform-input" value={form.dockerfilePath} onChange={(event) => setForm((current) => ({ ...current, dockerfilePath: event.target.value }))} /></label>
        </div>}
        {form.sourceType === 'image' && <label className="platform-field"><span>Docker image *</span><input className="platform-input" value={form.dockerImage} onChange={(event) => setForm((current) => ({ ...current, dockerImage: event.target.value }))} placeholder="ghcr.io/acme/payments-api:latest" required />{errors.dockerImage && <small className="platform-field-error">{errors.dockerImage}</small>}</label>}
        {form.sourceType === 'upload' && <label className="platform-field"><span>Project archive (.zip, .tar, .tar.gz) *</span><input className="platform-input file-input" type="file" accept=".zip,.tar,.gz,.tgz" onChange={(event) => setArchive(event.target.files?.[0] || null)} />{archive && <small>{archive.name} · {(archive.size / 1024 / 1024).toFixed(1)} MB</small>}{errors.archive && <small className="platform-field-error">{errors.archive}</small>}</label>}

        <div className="platform-form-section-heading"><span className="form-section-icon"><Server size={16} /></span><div><h2>Deployment target</h2><p>Select the server and runtime configuration.</p></div></div>
        <div className="platform-form-grid">
          <label className="platform-field"><span>Target server *</span><select className="platform-select" value={form.serverId} onChange={(event) => setForm((current) => ({ ...current, serverId: event.target.value }))} required disabled={!servers.some((server) => server.status === 'Online')}><option value="">Select a server</option>{servers.map((server) => <option value={server.id} key={server.id} disabled={server.status !== 'Online'}>{server.name} · {server.serverType} · {server.status}</option>)}</select>{errors.serverId && <small className="platform-field-error">{errors.serverId}</small>}</label>
          <label className="platform-field"><span>Environment</span><select className="platform-select" value={form.environment} onChange={(event) => setForm((current) => ({ ...current, environment: event.target.value }))}><option>Development</option><option>Staging</option><option>Production</option></select></label>
          <label className="platform-field"><span>Application port *</span><input className="platform-input" type="number" min="1" max="65535" value={form.port} onChange={(event) => setForm((current) => ({ ...current, port: event.target.value }))} required />{errors.port && <small className="platform-field-error">{errors.port}</small>}</label>
          <div className="platform-field"><span>Minimum resource requirements</span><div className="resource-requirements">
            <label><small>CPU cores</small><input className="platform-input" type="number" min="1" value={form.requirements.cpuCores} onChange={(event) => setForm((current) => ({ ...current, requirements: { ...current.requirements, cpuCores: event.target.value } }))} /></label>
            <label><small>RAM (GB)</small><input className="platform-input" type="number" min="1" value={form.requirements.ramGB} onChange={(event) => setForm((current) => ({ ...current, requirements: { ...current.requirements, ramGB: event.target.value } }))} /></label>
            <label><small>Storage (GB)</small><input className="platform-input" type="number" min="1" value={form.requirements.storageGB} onChange={(event) => setForm((current) => ({ ...current, requirements: { ...current.requirements, storageGB: event.target.value } }))} /></label>
          </div></div>
          {errors.requirements && <small className="platform-field-error">{errors.requirements}</small>}
        </div>
        <label className="platform-field"><span>Environment variables</span><textarea className="platform-textarea env-textarea" value={form.environmentText} onChange={(event) => setForm((current) => ({ ...current, environmentText: event.target.value }))} placeholder={'APP_ENV=staging\nLOG_LEVEL=info'} autoComplete="off" spellCheck="false" /><small>Enter KEY=value pairs, one per line. Values are sent only when using API mode and are not saved to preview records or deployment logs.</small>{errors.environmentText && <small className="platform-field-error">{errors.environmentText}</small>}</label>
        <div className="platform-callout platform-callout-blue"><Info size={15} /><span>Preview mode simulates build and rollout status. Real deployments require the FastAPI backend and configured server connections.</span></div>
        <div className="platform-form-actions"><Link className="platform-btn" to="/deployments">Cancel</Link><button className="platform-btn platform-btn-primary" type="submit" disabled={saving || !servers.some((server) => server.status === 'Online')}>{saving ? 'Submitting…' : 'Deploy application'}<Rocket size={14} /></button></div>
      </form>
    </section>
  );
}
