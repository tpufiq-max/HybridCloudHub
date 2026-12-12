import { ArrowLeft, Cloud, HardDrive, KeyRound, Server, ShieldCheck, Wifi } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '../components/Ui.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { platformService } from '../services/platformService.js';
import { validateServerForm } from '../features/servers/validation.js';

const initialForm = {
  name: '',
  serverType: 'Local',
  provider: 'On-prem',
  ip: '',
  region: '',
  os: 'Ubuntu 24.04 LTS',
  sshUser: '',
  sshPort: '22',
  sshKeyReference: '',
  cpuCores: '4',
  ramGB: '16',
  storageGB: '256',
};

export default function AddServer() {
  const navigate = useNavigate();
  const { addServer } = useLiveData();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [connectionState, setConnectionState] = useState('idle');
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setConnectionState('idle');
  };

  const changeServerType = (serverType) => {
    setForm((current) => ({ ...current, serverType, provider: serverType === 'Cloud' ? 'AWS' : 'On-prem' }));
    setErrors({});
    setConnectionState('idle');
  };

  const validate = () => {
    const next = validateServerForm(form);
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const testConnection = async () => {
    if (!validate()) return;
    setTesting(true);
    setConnectionState('testing');
    try {
      const result = await platformService.testServerConnection({
        ...form,
        sshPort: Number(form.sshPort),
        cpuCores: Number(form.cpuCores),
        ramGB: Number(form.ramGB),
        storageGB: Number(form.storageGB),
      });
      setConnectionState('success');
      notify(result.message || 'Connection test passed.');
    } catch (testError) {
      setConnectionState('error');
      notify(testError instanceof Error ? testError.message : 'Connection test failed.', 'error');
    } finally {
      setTesting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const created = await addServer({
        ...form,
        sshPort: Number(form.sshPort),
        cpuCores: Number(form.cpuCores),
        ramGB: Number(form.ramGB),
        storageGB: Number(form.storageGB),
        type: form.serverType === 'Cloud' ? 'Cloud compute' : 'Local compute',
      });
      notify(`${created.name} added. Connection status: ${created.status}.`);
      navigate('/servers');
    } catch (saveError) {
      notify(saveError instanceof Error ? saveError.message : 'Unable to add this server.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <PageHeader eyebrow="Infrastructure / Servers" title="Connect a server" description="Register local or cloud compute. SSH credentials remain backend-managed." action={<Link className="platform-btn" to="/servers"><ArrowLeft size={14} />Back to servers</Link>} />
      <form className="platform-panel platform-form-panel" onSubmit={submit}>
        <div className="platform-form-section-heading"><span className="form-section-icon"><Server size={16} /></span><div><h2>Connection type</h2><p>Select where this server is hosted.</p></div></div>
        <div className="platform-radio-group">
          <label className="platform-radio-option"><input type="radio" name="serverType" value="Local" checked={form.serverType === 'Local'} onChange={(event) => changeServerType(event.target.value)} /><span><strong>Local server</strong><small>On-premise, private network, or edge compute.</small></span></label>
          <label className="platform-radio-option"><input type="radio" name="serverType" value="Cloud" checked={form.serverType === 'Cloud'} onChange={(event) => changeServerType(event.target.value)} /><span><strong>Cloud server</strong><small>Virtual machines in a public cloud provider.</small></span></label>
        </div>
        <div className="platform-form-section-heading"><span className="form-section-icon"><Cloud size={16} /></span><div><h2>Server details</h2><p>Identify the host and specify its available capacity.</p></div></div>
        <div className="platform-form-grid">
          <label className="platform-field"><span>Server name *</span><input className="platform-input" name="name" value={form.name} onChange={change} placeholder="e.g. production-api-03" required />{errors.name && <small className="platform-field-error">{errors.name}</small>}</label>
          <label className="platform-field"><span>{form.serverType === 'Cloud' ? 'Cloud provider *' : 'Provider'}</span><select className="platform-select" name="provider" value={form.provider} onChange={change}>{(form.serverType === 'Cloud' ? ['AWS', 'Azure', 'GCP'] : ['On-prem', 'Local Docker', 'Edge device']).map((provider) => <option key={provider}>{provider}</option>)}</select></label>
          <label className="platform-field"><span>{form.serverType === 'Cloud' ? 'Public IP address *' : 'IP address *'}</span><input className="platform-input" name="ip" value={form.ip} onChange={change} placeholder="192.168.1.25" autoComplete="off" required />{errors.ip && <small className="platform-field-error">{errors.ip}</small>}</label>
          <label className="platform-field"><span>{form.serverType === 'Cloud' ? 'Region *' : 'Location'}</span><input className="platform-input" name="region" value={form.region} onChange={change} placeholder={form.serverType === 'Cloud' ? 'us-east-1' : 'Office / data center'} required={form.serverType === 'Cloud'} />{errors.region && <small className="platform-field-error">{errors.region}</small>}</label>
          <label className="platform-field"><span>Operating system *</span><select className="platform-select" name="os" value={form.os} onChange={change}><option>Ubuntu 24.04 LTS</option><option>Ubuntu 22.04 LTS</option><option>Debian 12</option><option>Rocky Linux 9</option><option>Windows Server 2022</option><option>Other Linux</option></select></label>
          <label className="platform-field"><span>SSH username *</span><input className="platform-input" name="sshUser" value={form.sshUser} onChange={change} placeholder="deploy" autoComplete="off" required />{errors.sshUser && <small className="platform-field-error">{errors.sshUser}</small>}</label>
          <label className="platform-field"><span>SSH port *</span><input className="platform-input" type="number" min="1" max="65535" name="sshPort" value={form.sshPort} onChange={change} required />{errors.sshPort && <small className="platform-field-error">{errors.sshPort}</small>}</label>
          <label className="platform-field"><span>SSH key reference *</span><input className="platform-input" name="sshKeyReference" value={form.sshKeyReference} onChange={change} placeholder="vault://infrastructure/production-key" autoComplete="off" required />{errors.sshKeyReference && <small className="platform-field-error">{errors.sshKeyReference}</small>}<small>Reference a secret already stored by the backend. Do not paste a private key or password.</small></label>
        </div>
        <div className="platform-form-section-heading"><span className="form-section-icon"><HardDrive size={16} /></span><div><h2>Server specifications</h2><p>Used to compare resources and recommend deployment targets.</p></div></div>
        <div className="platform-form-grid">
          <label className="platform-field"><span>CPU cores *</span><input className="platform-input" type="number" min="1" name="cpuCores" value={form.cpuCores} onChange={change} required />{errors.cpuCores && <small className="platform-field-error">{errors.cpuCores}</small>}</label>
          <label className="platform-field"><span>Total RAM (GB) *</span><input className="platform-input" type="number" min="1" name="ramGB" value={form.ramGB} onChange={change} required />{errors.ramGB && <small className="platform-field-error">{errors.ramGB}</small>}</label>
          <label className="platform-field"><span>Available storage (GB) *</span><input className="platform-input" type="number" min="1" name="storageGB" value={form.storageGB} onChange={change} required />{errors.storageGB && <small className="platform-field-error">{errors.storageGB}</small>}</label>
        </div>
        <div className="platform-callout platform-callout-blue"><ShieldCheck size={15} /><span>Credentials are never entered into or stored by this frontend. The backend must resolve the SSH key reference from a secure secret store.</span></div>
        {connectionState === 'success' && <div className="platform-callout platform-callout-green"><Wifi size={15} /><span>Connection test passed in preview mode. This does not open a real SSH connection.</span></div>}
        {connectionState === 'error' && <div className="platform-callout"><KeyRound size={15} /><span>Connection test failed. Review the server address and backend-managed key reference.</span></div>}
        <div className="platform-form-actions">
          <Link className="platform-btn" to="/servers">Cancel</Link>
          <button className="platform-btn" type="button" onClick={testConnection} disabled={testing || saving}>{testing ? 'Testing…' : 'Test connection'}</button>
          <button className="platform-btn platform-btn-primary" type="submit" disabled={saving || testing}>{saving ? 'Adding…' : 'Add server'}</button>
        </div>
      </form>
    </section>
  );
}
