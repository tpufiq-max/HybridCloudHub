import { ArrowLeft, Cloud, HardDrive, KeyRound, Server, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { LoadingSpinner, PageHeader, PlatformStatus } from '../components/Ui.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateServerConnection, validateServerForm } from '../features/servers/validation.js';
import { platformService } from '../services/platformService.js';
import { isBackendUnavailable, requireServerConnectionSuccess, SERVER_TEST_BACKEND_UNAVAILABLE_MESSAGE } from '../utils/backendErrors.js';

const initialForm = {
  name: '',
  serverType: 'Local',
  ip: '',
  os: 'Ubuntu 24.04 LTS',
  cpuCores: '4',
  ramGB: '16',
  storageGB: '256',
  sshUser: '',
  sshPort: '22',
  sshKeyReference: '',
};

function formFromServer(server) {
  return {
    name: server.name,
    serverType: server.serverType,
    ip: server.ip,
    os: server.os,
    cpuCores: String(server.cpuCores),
    ramGB: String(server.ramGB),
    storageGB: String(server.storageGB),
    sshUser: '',
    sshPort: '22',
    sshKeyReference: '',
  };
}

export default function AddServer() {
  const { serverId } = useParams();
  const isEditing = Boolean(serverId);
  const navigate = useNavigate();
  const { servers, loading, addServer, updateServer, markServerConnectionVerified, clearServerConnectionVerification } = useLiveData();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connectionState, setConnectionState] = useState('');
  const [connectionMessage, setConnectionMessage] = useState('');
  const initializedServerId = useRef('');
  const server = servers.find((item) => item.id === serverId);

  useEffect(() => {
    if (server && initializedServerId.current !== server.id) {
      setForm(formFromServer(server));
      initializedServerId.current = server.id;
    }
  }, [server]);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setConnectionState('');
    setConnectionMessage('');
    if (isEditing) clearServerConnectionVerification(serverId);
  };

  const changeServerType = (serverType) => {
    setForm((current) => ({ ...current, serverType }));
    setErrors((current) => ({ ...current, serverType: '' }));
    setConnectionState('');
    setConnectionMessage('');
    if (isEditing) clearServerConnectionVerification(serverId);
  };

  const testConnection = async () => {
    const nextErrors = validateServerConnection(form);
    setErrors((current) => ({ ...current, ...nextErrors }));
    if (Object.keys(nextErrors).length) return;
    setTesting(true);
    setConnectionState('');
    setConnectionMessage('');
    if (isEditing) clearServerConnectionVerification(serverId);
    try {
      const result = await platformService.testServerConnection({
        ...form,
        sshPort: Number(form.sshPort),
        cpuCores: Number(form.cpuCores),
        ramGB: Number(form.ramGB),
        storageGB: Number(form.storageGB),
      });
      requireServerConnectionSuccess(result);
      setConnectionState('success');
      if (isEditing) markServerConnectionVerified(serverId);
      notify(result?.message || 'The backend connection test passed.');
    } catch (testError) {
      setConnectionState('error');
      const message = isBackendUnavailable(testError)
        ? SERVER_TEST_BACKEND_UNAVAILABLE_MESSAGE
        : testError instanceof Error ? testError.message : 'Connection test failed.';
      setConnectionMessage(message);
      notify(message, 'error');
    } finally {
      setTesting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validateServerForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      const saved = isEditing
        ? await updateServer(serverId, form)
        : await addServer(form);
      if (connectionState === 'success') markServerConnectionVerified(saved.id);
      notify(isEditing ? `${saved.name} updated.` : `${saved.name} saved to your Supabase workspace.`);
      navigate(isEditing ? `/servers/${serverId}` : '/servers');
    } catch (saveError) {
      notify(saveError instanceof Error ? saveError.message : 'Unable to save the server record.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label={isEditing ? 'Loading server…' : 'Loading workspace…'} />;
  if (isEditing && !server) {
    return (
      <section className="platform-panel platform-empty">
        <span className="platform-empty-icon"><Server size={20} /></span>
        <h3>Server not found</h3>
        <p>This server is unavailable in your account.</p>
        <Link className="platform-btn platform-btn-primary" to="/servers"><ArrowLeft size={14} />Back to servers</Link>
      </section>
    );
  }

  return (
    <section>
      <PageHeader
        eyebrow="Infrastructure / Servers"
        title={isEditing ? 'Edit server' : 'Add a server'}
        description="Save server inventory to your authenticated Supabase workspace."
        action={<Link className="platform-btn" to={isEditing ? `/servers/${serverId}` : '/servers'}><ArrowLeft size={14} />Cancel</Link>}
      />
      <form className="platform-panel platform-form-panel" onSubmit={submit}>
        <div className="platform-form-section-heading"><span className="form-section-icon"><Server size={16} /></span><div><h2>Connection type</h2><p>Select the server category stored in your workspace.</p></div></div>
        <div className="platform-radio-group">
          <label className="platform-radio-option"><input type="radio" name="serverType" value="Local" checked={form.serverType === 'Local'} onChange={(event) => changeServerType(event.target.value)} /><span><strong>Local server</strong><small>On-premise, private network, or edge compute.</small></span></label>
          <label className="platform-radio-option"><input type="radio" name="serverType" value="Cloud" checked={form.serverType === 'Cloud'} onChange={(event) => changeServerType(event.target.value)} /><span><strong>Cloud server</strong><small>Virtual machines in a public cloud provider.</small></span></label>
        </div>
        <div className="platform-form-section-heading"><span className="form-section-icon"><Cloud size={16} /></span><div><h2>Server details</h2><p>These fields match the Supabase servers table.</p></div></div>
        <div className="platform-form-grid">
          <label className="platform-field"><span>Server name *</span><input className="platform-input" name="name" value={form.name} onChange={change} placeholder="e.g. production-api-03" required />{errors.name && <small className="platform-field-error">{errors.name}</small>}</label>
          <label className="platform-field"><span>IP address *</span><input className="platform-input" name="ip" value={form.ip} onChange={change} placeholder="192.168.1.25" autoComplete="off" required />{errors.ip && <small className="platform-field-error">{errors.ip}</small>}</label>
          <label className="platform-field"><span>Operating system *</span><select className="platform-select" name="os" value={form.os} onChange={change}><option>Ubuntu 24.04 LTS</option><option>Ubuntu 22.04 LTS</option><option>Debian 12</option><option>Rocky Linux 9</option><option>Windows Server 2022</option><option>Other Linux</option></select></label>
        </div>
        <div className="platform-form-section-heading"><span className="form-section-icon"><HardDrive size={16} /></span><div><h2>Server specifications</h2><p>Used for inventory and resource planning.</p></div></div>
        <div className="platform-form-grid">
          <label className="platform-field"><span>CPU cores *</span><input className="platform-input" type="number" min="1" name="cpuCores" value={form.cpuCores} onChange={change} required />{errors.cpuCores && <small className="platform-field-error">{errors.cpuCores}</small>}</label>
          <label className="platform-field"><span>Total RAM (GB) *</span><input className="platform-input" type="number" min="1" step="any" name="ramGB" value={form.ramGB} onChange={change} required />{errors.ramGB && <small className="platform-field-error">{errors.ramGB}</small>}</label>
          <label className="platform-field"><span>Total storage (GB) *</span><input className="platform-input" type="number" min="1" step="any" name="storageGB" value={form.storageGB} onChange={change} required />{errors.storageGB && <small className="platform-field-error">{errors.storageGB}</small>}</label>
        </div>
        <div className="platform-form-section-heading"><span className="form-section-icon"><ShieldCheck size={16} /></span><div><h2>Optional connection test</h2><p>These details are sent to FastAPI only for the test and are not stored in Supabase.</p></div></div>
        <div className="platform-form-grid">
          <label className="platform-field"><span>SSH username</span><input className="platform-input" name="sshUser" value={form.sshUser} onChange={change} placeholder="deploy" autoComplete="off" />{errors.sshUser && <small className="platform-field-error">{errors.sshUser}</small>}</label>
          <label className="platform-field"><span>SSH port</span><input className="platform-input" type="number" min="1" max="65535" name="sshPort" value={form.sshPort} onChange={change} />{errors.sshPort && <small className="platform-field-error">{errors.sshPort}</small>}</label>
          <label className="platform-field"><span>Backend-managed SSH key reference</span><input className="platform-input" name="sshKeyReference" value={form.sshKeyReference} onChange={change} placeholder="vault://infrastructure/server-key" autoComplete="off" />{errors.sshKeyReference && <small className="platform-field-error">{errors.sshKeyReference}</small>}<small>Never paste a password or private key.</small></label>
        </div>
        {connectionState === 'success' && <div className="platform-callout platform-callout-green"><PlatformStatus status="Connected" /><span>FastAPI verified this server connection. The database status remains unchanged until infrastructure status is synchronized.</span></div>}
        {connectionState === 'error' && <div className="platform-callout" role="alert"><KeyRound size={15} /><span>{connectionMessage}</span></div>}
        <div className="platform-callout platform-callout-blue"><span>Saving a server creates an inventory record with its database-default disconnected status. Live metrics and connection status require the backend or a server agent; no connection is simulated.</span></div>
        <div className="platform-form-actions">
          <Link className="platform-btn" to={isEditing ? `/servers/${serverId}` : '/servers'}>Cancel</Link>
          <button className="platform-btn" type="button" onClick={testConnection} disabled={testing || saving}>{testing ? 'Testing…' : 'Test connection'}</button>
          <button className="platform-btn platform-btn-primary" type="submit" disabled={saving || testing}>{saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add server'}</button>
        </div>
      </form>
    </section>
  );
}
