import { ChevronDown, Menu, Pause, Play, Search, Settings, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import NotificationDropdown from '../components/NotificationDropdown.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/servers': 'Servers',
  '/servers/new': 'Add server',
  '/deployments': 'Deployments',
  '/deployments/new': 'New deployment',
  '/deployment-history': 'Deployment history',
  '/monitoring': 'Monitoring',
  '/recommendations': 'Recommendations',
  '/settings': 'Settings',
};

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { servers, deployments, lastUpdated, loading, error, dataMode, refreshIntervalMs, paused, setPaused } = useLiveData();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query);
  const [popover, setPopover] = useState('');
  const title = pageTitles[pathname] || (pathname.startsWith('/servers/') ? 'Server details' : 'Hybrid Cloud');
  const normalizedQuery = debouncedQuery.trim().toLowerCase();
  const matches = normalizedQuery ? [
    ...servers.filter((server) => `${server.name} ${server.ip} ${server.provider}`.toLowerCase().includes(normalizedQuery))
      .map((server) => ({ id: server.id, title: server.name, subtitle: `Server · ${server.ip}`, to: `/servers/${server.id}` })),
    ...deployments.filter((deployment) => `${deployment.application || deployment.name} ${deployment.id}`.toLowerCase().includes(normalizedQuery))
      .map((deployment) => ({ id: deployment.id, title: deployment.application || deployment.name, subtitle: `Deployment · ${deployment.id}`, to: '/deployment-history' })),
  ].slice(0, 5) : [];
  const connectionClass = error ? 'offline' : paused ? 'paused' : dataMode === 'mock' ? 'preview' : '';
  const connectionText = error ? 'Connection issue' : paused ? 'Updates paused' : dataMode === 'mock' ? `Preview stream · ${refreshIntervalMs / 1000}s` : loading ? 'Connecting…' : 'API connected';

  const signOut = async () => {
    try {
      await logout();
    } catch (logoutError) {
      notify(logoutError instanceof Error ? logoutError.message : 'Sign out failed.', 'error');
    }
    navigate('/login', { replace: true });
  };

  return (
    <header className="platform-topbar">
      <div className="platform-topbar-left">
        <button type="button" className="platform-icon-button platform-menu-button" aria-label="Open navigation" onClick={onMenuClick}><Menu size={19} /></button>
        <h1 className="platform-topbar-title">{title}</h1>
      </div>
      <div className="platform-topbar-actions">
        <div className="platform-search-wrap">
          <label className="platform-search">
            <Search size={15} aria-hidden="true" />
            <input aria-label="Search servers and deployments" value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => setPopover('search')} placeholder="Search resources..." />
            {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}><X size={14} /></button>}
          </label>
          {popover === 'search' && normalizedQuery && (
            <div className="platform-search-results">
              {matches.length ? matches.map((match) => (
                <Link className="platform-search-result" key={match.id} to={match.to} onClick={() => { setPopover(''); setQuery(''); }}>
                  <Search size={14} /><span>{match.title}</span><small>{match.subtitle}</small>
                </Link>
              )) : <div className="platform-search-result">No matching resources</div>}
            </div>
          )}
        </div>
        <div className={`platform-connection ${connectionClass}`} title={error || (lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : 'Waiting for first data refresh')}>
          <span className="platform-connection-dot" /><span>{connectionText}</span>
        </div>
        <button type="button" className={`platform-icon-button${paused ? ' selected' : ''}`} aria-label={paused ? 'Resume telemetry updates' : 'Pause telemetry updates'} title={paused ? 'Resume updates' : 'Pause updates'} onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
        <NotificationDropdown />
        <div className="relative">
          <button type="button" className="platform-profile-button" aria-expanded={popover === 'profile'} onClick={() => setPopover(popover === 'profile' ? '' : 'profile')}>
            <span className="platform-avatar">{(user?.name || 'D').slice(0, 1).toUpperCase()}</span><span className="profile-name">{user?.name || 'Developer'}</span><ChevronDown size={13} />
          </button>
          {popover === 'profile' && (
            <div className="platform-popover profile-popover">
              <div className="profile-summary"><strong>{user?.name}</strong><small>{user?.email}</small></div>
              <Link to="/settings" className="profile-menu-link" onClick={() => setPopover('')}><Settings size={14} />Account settings</Link>
              <button type="button" className="profile-menu-link" onClick={signOut}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
