import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { TripsProvider } from './context/TripsContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <TripsProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </TripsProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
