import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register, loading, authError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const result = await register(form);
      if (result.confirmationRequired) {
        setMessage('Check your email to confirm your Supabase account before signing in.');
        return;
      }
      navigate('/dashboard', { replace: true });
    } catch (registerError) {
      setError(registerError instanceof Error ? registerError.message : 'Unable to create your account.');
    }
  };

  return (
    <AuthShell>
      <div className="auth-form-kicker">GET STARTED</div>
      <h2>Create your account</h2>
      <p>Set up your workspace to manage local and cloud infrastructure.</p>
      <form onSubmit={submit}>
        <label className="platform-field"><span>Full name</span><input className="platform-input" autoComplete="name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Jordan Lee" minLength="2" required /></label>
        <label className="platform-field"><span>Work email</span><input className="platform-input" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="you@company.com" required /></label>
        <label className="platform-field"><span>Password</span><input className="platform-input" type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} placeholder="At least 8 characters" minLength="8" required /><small>Use at least 8 characters. Supabase securely manages your password.</small></label>
        {(error || authError) && <p className="platform-field-error" role="alert">{error || authError}</p>}
        {message && <div className="platform-callout platform-callout-green" role="status">{message}</div>}
        <button className="platform-btn platform-btn-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}<ArrowRight size={15} /></button>
      </form>
      <div className="auth-form-foot">Already have an account? <Link className="auth-link" to="/login">Sign in</Link></div>
    </AuthShell>
  );
}
