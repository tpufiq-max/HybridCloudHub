import { useState } from 'react';

import {
  Activity,
  Boxes,
  CircleGauge,
  History,
  LayoutDashboard,
  LogOut,
  Server,
  Settings,
  Sparkles,
  Monitor,
  ChevronDown,
  ChevronRight,
  PlusCircle,
  Layers,
  Cpu,
  KeyRound,
  ShieldCheck,
  HardDrive,
  Camera,
  ClipboardList
} from 'lucide-react';

import {
  NavLink,
  useNavigate,
  useLocation
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

import brandMark from '../assets/hybrid-cloud-mark.svg';

const navigation = [
  {
    label: 'Servers',
    to: '/servers',
    icon: Server
  },
  {
    label: 'Deployments',
    to: '/deployments',
    icon: Boxes
  },
  {
    label: 'Monitoring',
    to: '/monitoring',
    icon: Activity
  },
  {
    label: 'Recommendations',
    to: '/recommendations',
    icon: Sparkles
  },
  {
    label: 'Deployment History',
    to: '/deployment-history',
    icon: History
  },
  {
    label: 'Activity Logs',
    to: '/activity-logs',
    icon: ClipboardList
  }
];

const vmNavigation = [
  {
    label: 'Instances',
    to: '/virtual-machines/instances',
    icon: Server,
    ready: true
  },
  {
    label: 'Launch Instance',
    to: '/virtual-machines/launch',
    icon: PlusCircle,
    ready: true
  },
  {
    label: 'Machine Images',
    to: '/virtual-machines/images',
    icon: Layers,
    ready: true
  },
  {
    label: 'Instance Types',
    to: '/virtual-machines/instance-types',
    icon: Cpu,
    ready: true
  },
  {
    label: 'Key Pairs',
    to: '/virtual-machines/key-pairs',
    icon: KeyRound,
    ready: true
  },
  {
    label: 'Security Groups',
    to: '/virtual-machines/security-groups',
    icon: ShieldCheck,
    ready: true
  },
  {
    label: 'Storage Volumes',
    to: '/virtual-machines/volumes',
    icon: HardDrive,
    ready: true
  },
  {
    label: 'Snapshots',
    to: '/virtual-machines/snapshots',
    icon: Camera,
    ready: true
  }
];

export default function Sidebar({ open, onClose }) {

  const {
    user,
    logout,
    profile,
    profileLoading,
    profileError,
    isAdmin
  } = useAuth();

  const { notify } = useToast();

  const navigate = useNavigate();
  const location = useLocation();

  const vmActive =
    location.pathname.startsWith('/virtual-machines');

  const [vmExpanded, setVmExpanded] =
    useState(vmActive);

  // Administrator access must be verified
  // using the Supabase database profile.

  const canAccessAdmin = Boolean(
    user &&
    profile &&
    profile.id === user.id &&
    !profileLoading &&
    !profileError &&
    isAdmin
  );

  const displayName =
    profile?.full_name ||
    user?.name ||
    'Developer';

  async function signOut() {

    try {

      await logout();

      navigate('/login', { replace: true });

    } catch (error) {

      notify(
        error.message || 'Unable to sign out',
        'error'
      );

    }

  }

  return (

    <>

      <button
        type="button"
        className={`mobile-overlay${open ? ' visible' : ''}`}
        aria-label="Close navigation"
        onClick={onClose}
      />

      <aside
        className={`platform-sidebar${open ? ' open' : ''}`}
        style={{ overflowY: 'auto' }}
      >

        {/* Platform branding */}

        <NavLink
          to="/dashboard"
          className="platform-brand"
          onClick={onClose}
        >

          <span className="platform-brand-mark">

            <img
              src={brandMark}
              alt="Hybrid Cloud"
            />

          </span>

          <span>

            <strong>Hybrid Cloud</strong>

            <small>DEPLOYMENT PLATFORM</small>

          </span>

        </NavLink>

        {/* Workspace navigation */}

        <div className="platform-nav-label">
          Workspace
        </div>

        <nav className="platform-nav">

          <NavLink
            to="/dashboard"
            onClick={onClose}
            className={({ isActive }) =>
              `platform-nav-link${isActive ? ' active' : ''}`
            }
          >

            <LayoutDashboard size={19} />

            <span>Dashboard</span>

          </NavLink>

          {/* Expandable Virtual Machines menu */}

          <button
            type="button"
            aria-expanded={vmExpanded}
            aria-controls="vm-submenu"
            className={`platform-nav-link${vmActive ? ' active' : ''}`}
            onClick={() =>
              setVmExpanded(previous => !previous)
            }
            style={{
              width: '100%',
              textAlign: 'left',
              cursor: 'pointer'
            }}
          >

            <Monitor size={19} />

            <span style={{ flex: 1 }}>
              Virtual Machines
            </span>

            {vmExpanded
              ? <ChevronDown size={16} />
              : <ChevronRight size={16} />}

          </button>

          {vmExpanded && (

            <div
              id="vm-submenu"
              style={{
                marginLeft: 20,
                paddingLeft: 10,
                borderLeft:
                  '1px solid rgba(148,163,184,0.20)',
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
                marginBottom: 8
              }}
            >

              {vmNavigation.map(
                ({ label, to, icon: Icon, ready }) =>

                  ready ? (

                    <NavLink
                      key={to}
                      to={to}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `platform-nav-link${isActive ? ' active' : ''}`
                      }
                      style={{
                        fontSize: 12,
                        minHeight: 36
                      }}
                    >

                      <Icon size={16} />

                      <span>{label}</span>

                    </NavLink>

                  ) : (

                    <button
                      key={to}
                      type="button"
                      className="platform-nav-link"
                      disabled
                      title="Page under development"
                      style={{
                        fontSize: 12,
                        minHeight: 36,
                        opacity: 0.45,
                        cursor: 'not-allowed',
                        textAlign: 'left'
                      }}
                    >

                      <Icon size={16} />

                      <span>{label}</span>

                    </button>

                  )

              )}

            </div>

          )}

          {/* Other workspace modules */}

          {navigation.map(
            ({ label, to, icon: Icon }) => (

              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `platform-nav-link${isActive ? ' active' : ''}`
                }
              >

                <Icon size={19} />

                <span>{label}</span>

              </NavLink>

            )
          )}

        </nav>

        {/* Administrator-only navigation */}

        {canAccessAdmin && (

          <>

            <div className="platform-nav-label">
              Administration
            </div>

            <nav className="platform-nav">

              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  `platform-nav-link${isActive ? ' active' : ''}`
                }
                title="Administrator Dashboard"
              >

                <ShieldCheck size={19} />

                <span>Admin Dashboard</span>

              </NavLink>

            </nav>

          </>

        )}

        <div className="platform-sidebar-spacer" />

        {/* Account navigation */}

        <div className="platform-nav-label">
          Account
        </div>

        <nav className="platform-nav">

          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `platform-nav-link${isActive ? ' active' : ''}`
            }
          >

            <Settings size={19} />

            <span>Settings</span>

          </NavLink>

        </nav>

        {/* User account */}

        <div className="platform-account">

          <div className="platform-user">

            <span className="platform-avatar">

              {displayName
                .slice(0, 1)
                .toUpperCase()}

            </span>

            <span className="platform-user-copy">

              <strong>
                {displayName}
              </strong>

              <small>
                {user?.email || 'Email unavailable'}
              </small>

              <small
                style={{
                  color: canAccessAdmin
                    ? '#22c55e'
                    : '#94a3b8',
                  fontSize: 10,
                  fontWeight: 600,
                  marginTop: 3
                }}
              >

                {profileLoading
                  ? 'Verifying role...'
                  : profileError || !profile
                    ? 'Role unavailable'
                    : canAccessAdmin
                      ? 'ADMINISTRATOR'
                      : 'USER'}

              </small>

            </span>

            {canAccessAdmin ? (

              <ShieldCheck
                size={17}
                color="#22c55e"
              />

            ) : (

              <CircleGauge
                size={17}
                color="#7c8da5"
              />

            )}

          </div>

          <button
            type="button"
            className="platform-logout"
            onClick={signOut}
          >

            <LogOut size={18} />

            <span>Sign out</span>

          </button>

        </div>

      </aside>

    </>

  );

}