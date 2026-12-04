import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ToastProvider } from './components/ui';
import { AdminProvider } from './context/AdminContext';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { CatalogProvider } from './context/CatalogContext';
import './styles.css';
import './theme.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <BrowserRouter>
    <AuthProvider>
      <CatalogProvider>
        <BookingProvider>
          <AdminProvider>
            <ToastProvider>
              <App />
            </ToastProvider>
          </AdminProvider>
        </BookingProvider>
      </CatalogProvider>
    </AuthProvider>
  </BrowserRouter>,
);
