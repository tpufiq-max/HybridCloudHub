import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { error, telemetryError, lastUpdated, reload } = useLiveData();

  return (
    <div className="platform-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="platform-main">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="platform-page-content">
          {error && (
            <div className="platform-callout" role="alert">
              <span>Data connection issue</span>
              <span>{error}</span>
              <button type="button" className="platform-btn platform-btn-sm" onClick={reload}>Retry</button>
            </div>
          )}
          {telemetryError && (
            <div className="platform-callout" role="status">
              <span>Telemetry unavailable</span>
              <span>{telemetryError} Supabase inventory and deployment records remain available.</span>
            </div>
          )}
          <Outlet />
        </main>
        <footer className="platform-footer">
          <span>Hybrid Cloud Deployment Platform</span>
          <span>{lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString()}` : 'Waiting for telemetry'}</span>
        </footer>
      </div>
    </div>
  );
}
