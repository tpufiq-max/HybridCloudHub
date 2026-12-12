import { ArrowRight, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login, loading, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await login(form);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Unable to sign in.');
    }
  };

  return (
    <AuthShell>
      <div className="auth-form-kicker"><LockKeyhole size={15} /> SECURE WORKSPACE</div>
      <h2>Welcome back</h2>
      <p>Sign in to manage your hybrid cloud infrastructure.</p>
      {authError && <p className="platform-field-error" role="alert">{authError}</p>}
      <form onSubmit={submit}>
        <label className="platform-field"><span>Work email</span><input className="platform-input" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required /></label>
        <label className="platform-field"><span>Password</span><input className="platform-input" type="password" autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} required /></label>
        {error && <p className="platform-field-error" role="alert">{error}</p>}
        <div className="auth-form-row"><span>Session protected</span><Link className="auth-link" to="/forgot-password">Forgot password?</Link></div>
        <button className="platform-btn platform-btn-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}<ArrowRight size={15} /></button>
      </form>
      <div className="auth-form-foot">New to Hybrid Cloud? <Link className="auth-link" to="/register">Create an account</Link></div>
      <div className="auth-security-note"><LockKeyhole size={13} /> Authentication is handled securely by Supabase.</div>
    </AuthShell>
  );
}
