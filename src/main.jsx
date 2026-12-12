import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';
import './styles/platform.css';
import { LiveDataProvider } from './context/LiveDataContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <LiveDataProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </LiveDataProvider>
    </AuthProvider>
  </React.StrictMode>,
);
