import { Activity, Boxes, CircleGauge, History, LayoutDashboard, LogOut, Server, Settings, Sparkles } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import brandMark from '../assets/hybrid-cloud-mark.svg';

const navigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Servers', to: '/servers', icon: Server },
  { label: 'Deployments', to: '/deployments', icon: Boxes },
  { label: 'Monitoring', to: '/monitoring', icon: Activity },
  { label: 'Recommendations', to: '/recommendations', icon: Sparkles },
  { label: 'Deployment History', to: '/deployment-history', icon: History },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const signOut = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Sign out failed.', 'error');
    }
  };

  return (
    <>
      <button className={`mobile-overlay${open ? ' visible' : ''}`} aria-label="Close navigation" onClick={onClose} />
      <aside className={`platform-sidebar${open ? ' open' : ''}`}>
        <NavLink className="platform-brand" to="/dashboard" onClick={onClose}>
          <span className="platform-brand-mark"><img src={brandMark} alt="" /></span>
          <span><strong>Hybrid Cloud</strong><small>DEPLOYMENT PLATFORM</small></span>
        </NavLink>
        <div className="platform-nav-label">Workspace</div>
        <nav className="platform-nav" aria-label="Main navigation">
          {navigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `platform-nav-link${isActive ? ' active' : ''}`}>
              <Icon size={16} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="platform-sidebar-spacer" />
        <div className="platform-nav-label">Account</div>
        <NavLink to="/settings" onClick={onClose} className={({ isActive }) => `platform-nav-link${isActive ? ' active' : ''}`}>
          <Settings size={16} strokeWidth={1.8} /><span>Settings</span>
        </NavLink>
        <div className="platform-account">
          <div className="platform-user">
            <span className="platform-avatar">{(user?.name || 'Developer').slice(0, 1).toUpperCase()}</span>
            <span className="platform-user-copy"><strong>{user?.name || 'Developer'}</strong><small>{user?.email || 'developer@example.com'}</small></span>
            <CircleGauge size={15} color="#7c8da5" />
          </div>
          <button type="button" className="platform-logout" onClick={signOut}><LogOut size={15} /><span>Sign out</span></button>
        </div>
      </aside>
    </>
  );
}
