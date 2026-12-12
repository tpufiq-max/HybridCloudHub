import { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { validateServerConnection } from '../features/servers/validation.js';
import { Modal } from './Ui.jsx';

const initialForm = { sshUser: '', sshPort: '22', sshKeyReference: '' };

export default function ServerConnectionTestDialog({ server, open, onClose, onTest }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [testError, setTestError] = useState('');
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initialForm);
      setErrors({});
      setTestError('');
    }
  }, [open, server?.id]);

  const close = () => {
    if (!testing) onClose();
  };

  const change = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setTestError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validateServerConnection({ ...form, ip: server.ip });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setTesting(true);
    setTestError('');
    try {
      await onTest(form);
      onClose();
    } catch (error) {
      setTestError(error instanceof Error ? error.message : 'Connection test failed.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <Modal open={open} title={`Test connection${server ? ` · ${server.name}` : ''}`} description="FastAPI will verify this server. Connection details are not saved to Supabase." onClose={close}>
      <form onSubmit={submit}>
        <div className="platform-form-grid">
          <label className="platform-field"><span>SSH username *</span><input className="platform-input" name="sshUser" value={form.sshUser} onChange={change} autoComplete="off" required />{errors.sshUser && <small className="platform-field-error">{errors.sshUser}</small>}</label>
          <label className="platform-field"><span>SSH port *</span><input className="platform-input" type="number" min="1" max="65535" name="sshPort" value={form.sshPort} onChange={change} required />{errors.sshPort && <small className="platform-field-error">{errors.sshPort}</small>}</label>
          <label className="platform-field"><span>Backend-managed SSH key reference *</span><input className="platform-input" name="sshKeyReference" value={form.sshKeyReference} onChange={change} placeholder="vault://infrastructure/server-key" autoComplete="off" required />{errors.sshKeyReference && <small className="platform-field-error">{errors.sshKeyReference}</small>}<small>Never paste a password or private key.</small></label>
        </div>
        {testError && <div className="platform-callout" role="alert"><KeyRound size={15} /><span>{testError}</span></div>}
        <div className="confirm-actions">
          <button type="button" className="button button-secondary" onClick={close} disabled={testing}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={testing}>{testing ? 'Testing…' : 'Test connection'}</button>
        </div>
      </form>
    </Modal>
  );
}
