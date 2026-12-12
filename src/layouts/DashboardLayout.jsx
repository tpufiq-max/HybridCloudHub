import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import { useLiveData } from '../context/LiveDataContext.jsx';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { dataMode, error, lastUpdated, reload } = useLiveData();

  return (
    <div className="platform-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="platform-main">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="platform-page-content">
          {dataMode === 'mock' && (
            <div className="platform-callout" role="status">
              <span>Preview data</span>
              <span>Server statuses, metrics, and deployments are simulated for demonstration. Connect the FastAPI service to view infrastructure data.</span>
            </div>
          )}
          {error && (
            <div className="platform-callout" role="alert">
              <span>Data connection issue</span>
              <span>{error}</span>
              <button type="button" className="platform-btn platform-btn-sm" onClick={reload}>Retry</button>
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
