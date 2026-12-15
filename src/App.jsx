import { lazy, Suspense } from 'react';

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from 'react-router-dom';

import LoadingFallback from './components/LoadingFallback.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AdminRoute from './routes/AdminRoute.jsx';

// Existing platform pages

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

// MyCloud Virtual Machine pages

const Instances = lazy(() => import('./pages/Instances.jsx'));
const LaunchInstance = lazy(() => import('./pages/LaunchInstance.jsx'));
const MachineImages = lazy(() => import('./pages/MachineImages.jsx'));
const InstanceTypes = lazy(() => import('./pages/InstanceTypes.jsx'));
const KeyPairs = lazy(() => import('./pages/KeyPairs.jsx'));
const SecurityGroups = lazy(() => import('./pages/SecurityGroups.jsx'));
const StorageVolumes = lazy(() => import('./pages/StorageVolumes.jsx'));
const Snapshots = lazy(() => import('./pages/Snapshots.jsx'));
const InstanceDetails = lazy(() => import('./pages/InstanceDetails.jsx'));

// Platform audit and administration

const ActivityLogs = lazy(() => import('./pages/ActivityLogs.jsx'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'));

export default function App() {

  return (

    <BrowserRouter>

      <Suspense fallback={<LoadingFallback />}>

        <Routes>

          {/* Public authentication routes */}

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password"
            element={<ResetPassword />}
          />

          {/* Authenticated application routes */}

          <Route element={<ProtectedRoute />}>

            <Route element={<DashboardLayout />}>

              <Route
                index
                element={<Navigate to="/dashboard" replace />}
              />

              {/* Dashboard */}

              <Route
                path="/dashboard"
                element={<Dashboard />}
              />

              {/* MyCloud Virtual Machines */}

              <Route
                path="/virtual-machines"
                element={
                  <Navigate
                    to="/virtual-machines/instances"
                    replace
                  />
                }
              />

              <Route
                path="/virtual-machines/instances"
                element={<Instances />}
              />

              <Route
                path="/virtual-machines/instances/:instanceId"
                element={<InstanceDetails />}
              />

              <Route
                path="/virtual-machines/launch"
                element={<LaunchInstance />}
              />

              <Route
                path="/virtual-machines/images"
                element={<MachineImages />}
              />

              <Route
                path="/virtual-machines/instance-types"
                element={<InstanceTypes />}
              />

              <Route
                path="/virtual-machines/key-pairs"
                element={<KeyPairs />}
              />

              <Route
                path="/virtual-machines/security-groups"
                element={<SecurityGroups />}
              />

              <Route
                path="/virtual-machines/volumes"
                element={<StorageVolumes />}
              />

              <Route
                path="/virtual-machines/snapshots"
                element={<Snapshots />}
              />

              {/* Existing server management */}

              <Route
                path="/servers"
                element={<Servers />}
              />

              <Route
                path="/servers/new"
                element={<AddServer />}
              />

              <Route
                path="/servers/:serverId/edit"
                element={<AddServer />}
              />

              <Route
                path="/servers/:serverId"
                element={<ServerDetails />}
              />

              {/* Existing deployment management */}

              <Route
                path="/deployments"
                element={<Deployments />}
              />

              <Route
                path="/deployments/new"
                element={<NewDeployment />}
              />

              <Route
                path="/deployment-history"
                element={<DeploymentHistory />}
              />

              {/* Existing platform features */}

              <Route
                path="/monitoring"
                element={<Monitoring />}
              />

              <Route
                path="/recommendations"
                element={<Recommendations />}
              />

              {/* Activity Logs */}

              <Route
                path="/activity-logs"
                element={<ActivityLogs />}
              />

              {/* Administrator-only routes */}

              <Route element={<AdminRoute />}>

                <Route
                  path="/admin"
                  element={<AdminDashboard />}
                />

              </Route>

              {/* Account settings */}

              <Route
                path="/settings"
                element={<Settings />}
              />

            </Route>

          </Route>

          {/* Page not found */}

          <Route
            path="*"
            element={<NotFound />}
          />

        </Routes>

      </Suspense>

    </BrowserRouter>

  );

}