import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { MockDataProvider } from './context/MockDataContext';
import { ToastProvider } from './components/ui';
import './styles.css';
import './theme.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <MockDataProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </MockDataProvider>
    </AuthProvider>
  </BrowserRouter>
);
