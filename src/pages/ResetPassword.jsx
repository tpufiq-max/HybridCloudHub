import { ArrowRight, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ResetPassword() {
  const { resetPassword, loading } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmation) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await resetPassword(password);
      navigate('/dashboard', { replace: true });
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Unable to reset your password.');
    }
  };

  return (
    <AuthShell>
      <div className="auth-form-kicker"><LockKeyhole size={15} /> ACCOUNT RECOVERY</div>
      <h2>Choose a new password</h2>
      <p>Set a new password for your Supabase account.</p>
      <form onSubmit={submit}>
        <label className="platform-field"><span>New password</span><input className="platform-input" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength="8" required /></label>
        <label className="platform-field"><span>Confirm new password</span><input className="platform-input" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength="8" required /></label>
        {error && <p className="platform-field-error" role="alert">{error}</p>}
        <button className="platform-btn platform-btn-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Updating…' : 'Update password'}<ArrowRight size={15} /></button>
      </form>
      <div className="auth-form-foot"><Link className="auth-link" to="/login">Back to sign in</Link></div>
    </AuthShell>
  );
}
