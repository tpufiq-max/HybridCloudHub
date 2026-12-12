import { ArrowLeft, MailCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await sendPasswordReset(email);
      setMessage(response.message || 'If this address is registered, reset instructions will be sent.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to request a password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="auth-form-kicker"><MailCheck size={15} /> ACCOUNT RECOVERY</div>
      <h2>Reset your password</h2>
      <p>Enter the email address associated with your workspace.</p>
      <form onSubmit={submit}>
        <label className="platform-field"><span>Work email</span><input className="platform-input" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required /></label>
        {message && <div className="platform-callout platform-callout-green" role="status">{message}</div>}
        {error && <p className="platform-field-error" role="alert">{error}</p>}
        <button className="platform-btn platform-btn-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Sending…' : 'Send reset instructions'}</button>
      </form>
      <div className="auth-form-foot"><Link className="auth-link" to="/login"><ArrowLeft size={13} /> Back to sign in</Link></div>
    </AuthShell>
  );
}
