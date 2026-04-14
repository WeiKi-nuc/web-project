import React, { Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import AppRoutes from './routes';
import Layout from './components/Layout';
import { AuthProvider } from './stores/authStore';
import { SocketProvider } from './hooks/useSocket';
import ToastProvider from './components/ui/Toast';
import LoadingSpinner from './components/ui/LoadingSpinner';

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter>
        <AuthProvider>
          <SocketProvider>
            <Suspense fallback={<LoadingSpinner fullScreen />}>
              <Layout>
                <AppRoutes />
              </Layout>
            </Suspense>
            <ToastProvider />
          </SocketProvider>
        </AuthProvider>
      </BrowserRouter>
    </I18nextProvider>
  );
}

export default App;
