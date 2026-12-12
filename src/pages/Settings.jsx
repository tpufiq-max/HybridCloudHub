import { Bell, Check, LockKeyhole, Moon, Save, Sun, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '../components/Ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const settingsKey = 'hybrid-cloud-preferences';
const defaultPreferences = { notifications: true, weeklyDigest: false, compactTables: false, theme: 'dark' };

function PreferenceToggle({ title, description, checked, onChange }) {
  return (
    <div className="settings-preference-row">
      <div><strong>{title}</strong><p>{description}</p></div>
      <button type="button" className={`settings-toggle${checked ? ' on' : ''}`} role="switch" aria-checked={checked} aria-label={title} onClick={onChange}><span /></button>
    </div>
  );
}

export default function Settings() {
  const { user, updateProfile, changePassword, loading } = useAuth();
  const { notify } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' });
  const [passwordError, setPasswordError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(settingsKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setPreferences({ ...defaultPreferences, ...parsed });
      }
    } catch {
      notify('Saved preferences could not be loaded from this browser.', 'error');
    }
  }, [notify]);

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
    document.documentElement.classList.toggle('compact-tables', preferences.compactTables);
  }, [preferences.theme, preferences.compactTables]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile({ name: name.trim() });
      notify('Profile updated.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePreferences = () => {
    try {
      window.localStorage.setItem(settingsKey, JSON.stringify(preferences));
      notify('Preferences saved on this device.');
    } catch {
      notify('Preferences could not be saved in this browser.', 'error');
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    if (password.next.length < 8) return setPasswordError('New password must contain at least 8 characters.');
    if (password.next !== password.confirm) return setPasswordError('New password and confirmation do not match.');
    try {
      const result = await changePassword({ currentPassword: password.current, newPassword: password.next });
      notify(result.message || 'Password updated.');
      setPassword({ current: '', next: '', confirm: '' });
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Unable to update password.');
    }
  };

  return (
    <section>
      <PageHeader eyebrow="Workspace" title="Settings" description="Manage your profile, security, and platform preferences." />
      <div className="settings-page-grid">
        <article className="platform-panel settings-panel">
          <div className="platform-panel-header"><div><h2><UserRound size={15} /> Profile and account</h2><p>Personal details for your workspace account.</p></div></div>
          <form onSubmit={saveProfile}>
            <label className="platform-field"><span>Full name</span><input className="platform-input" value={name} onChange={(event) => setName(event.target.value)} minLength="2" required /></label>
            <label className="platform-field"><span>Account email</span><input className="platform-input" type="email" value={user?.email || ''} readOnly /><small>Email address is managed by the authentication provider.</small></label>
            <button type="submit" className="platform-btn platform-btn-primary" disabled={savingProfile || loading}><Save size={14} />{savingProfile ? 'Saving…' : 'Save profile'}</button>
          </form>
        </article>
        <article className="platform-panel settings-panel">
          <div className="platform-panel-header"><div><h2><Moon size={15} /> Appearance</h2><p>Choose the dashboard theme for this browser.</p></div></div>
          <div className="theme-choices">
            <button type="button" className={`theme-choice${preferences.theme === 'dark' ? ' active' : ''}`} onClick={() => setPreferences((current) => ({ ...current, theme: 'dark' }))}><Moon size={16} /><span>Dark</span>{preferences.theme === 'dark' && <Check size={14} />}</button>
            <button type="button" className={`theme-choice${preferences.theme === 'light' ? ' active' : ''}`} onClick={() => setPreferences((current) => ({ ...current, theme: 'light' }))}><Sun size={16} /><span>Light</span>{preferences.theme === 'light' && <Check size={14} />}</button>
          </div>
          <PreferenceToggle title="Compact tables" description="Reduce row height on resource and deployment tables." checked={preferences.compactTables} onChange={() => setPreferences((current) => ({ ...current, compactTables: !current.compactTables }))} />
        </article>
        <article className="platform-panel settings-panel">
          <div className="platform-panel-header"><div><h2><Bell size={15} /> Notifications</h2><p>Choose which workspace notifications you receive.</p></div></div>
          <PreferenceToggle title="Infrastructure alerts" description="Health, connectivity, and resource threshold updates." checked={preferences.notifications} onChange={() => setPreferences((current) => ({ ...current, notifications: !current.notifications }))} />
          <PreferenceToggle title="Weekly usage summary" description="A weekly email summary of utilization and deployment activity." checked={preferences.weeklyDigest} onChange={() => setPreferences((current) => ({ ...current, weeklyDigest: !current.weeklyDigest }))} />
          <button type="button" className="platform-btn platform-btn-primary" onClick={savePreferences}><Save size={14} />Save preferences</button>
        </article>
        <article className="platform-panel settings-panel">
          <div className="platform-panel-header"><div><h2><LockKeyhole size={15} /> Security</h2><p>Change your account password through the configured authentication service.</p></div></div>
          <form onSubmit={submitPassword}>
            <label className="platform-field"><span>Current password</span><input className="platform-input" type="password" autoComplete="current-password" value={password.current} onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))} required /></label>
            <label className="platform-field"><span>New password</span><input className="platform-input" type="password" autoComplete="new-password" value={password.next} onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))} minLength="8" required /></label>
            <label className="platform-field"><span>Confirm new password</span><input className="platform-input" type="password" autoComplete="new-password" value={password.confirm} onChange={(event) => setPassword((current) => ({ ...current, confirm: event.target.value }))} minLength="8" required /></label>
            {passwordError && <p className="platform-field-error" role="alert">{passwordError}</p>}
            <button type="submit" className="platform-btn" disabled={loading}><LockKeyhole size={14} />Update password</button>
          </form>
          <div className="platform-callout platform-callout-blue">Passwords are not stored in local browser settings. In preview mode, password changes are simulated.</div>
        </article>
      </div>
    </section>
  );
}
