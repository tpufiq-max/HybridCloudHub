import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoadingFallback from './components/LoadingFallback.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';

const AddServer = lazy(() => import('./pages/AddServer.jsx'));
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const DeploymentHistory = lazy(() => import('./pages/DeploymentHistory.jsx'));
const Deployments = lazy(() => import('./pages/Deployments.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Monitoring = lazy(() => import('./pages/Monitoring.jsx'));
const NewDeployment = lazy(() => import('./pages/NewDeployment.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const Recommendations = lazy(() => import('./pages/Recommendations.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const ResetPassword = lazy(() => import('./pages/ResetPassword.jsx'));
const ServerDetails = lazy(() => import('./pages/ServerDetails.jsx'));
const Servers = lazy(() => import('./pages/Servers.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/servers" element={<Servers />} />
              <Route path="/servers/new" element={<AddServer />} />
              <Route path="/servers/:serverId/edit" element={<AddServer />} />
              <Route path="/servers/:serverId" element={<ServerDetails />} />
              <Route path="/deployments" element={<Deployments />} />
              <Route path="/deployments/new" element={<NewDeployment />} />
              <Route path="/deployment-history" element={<DeploymentHistory />} />
              <Route path="/monitoring" element={<Monitoring />} />
              <Route path="/recommendations" element={<Recommendations />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
