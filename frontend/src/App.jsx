import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { PageLoader } from './components/common/Loading';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Lazy-loaded pages
const HomePage = lazy(() => import('./pages/public/HomePage'));
const ServicesPage = lazy(() => import('./pages/public/ServicesPage'));
const ProviderProfilePage = lazy(() => import('./pages/public/ProviderProfilePage'));
const LoginPage = lazy(() => import('./pages/public/LoginPage'));

const UserDashboard = lazy(() => import('./pages/user/UserDashboard'));

const ProviderRegisterPage = lazy(() => import('./pages/provider/ProviderRegisterPage'));
const ProviderDashboard = lazy(() => import('./pages/provider/ProviderDashboard'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

const Layout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">
      {children}
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><PageLoader /></div>}>
          <Routes>
            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />

            {/* Public */}
            <Route path="/" element={<Layout><HomePage /></Layout>} />
            <Route path="/services" element={<Layout><ServicesPage /></Layout>} />
            <Route path="/provider/:id" element={<Layout><ProviderProfilePage /></Layout>} />

            {/* User */}
            <Route path="/dashboard" element={
              <Layout>
                <ProtectedRoute>
                  <UserDashboard />
                </ProtectedRoute>
              </Layout>
            } />

            {/* Provider */}
            <Route path="/provider/register" element={<Layout><ProviderRegisterPage /></Layout>} />
            <Route path="/provider/dashboard" element={
              <Layout>
                <ProtectedRoute roles={['provider']}>
                  <ProviderDashboard />
                </ProtectedRoute>
              </Layout>
            } />

            {/* Admin */}
            <Route path="/admin" element={
              <Layout>
                <ProtectedRoute roles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              </Layout>
            } />

            {/* 404 */}
            <Route path="*" element={
              <Layout>
                <div className="flex flex-col items-center justify-center min-h-96 text-center px-4">
                  <div className="text-6xl mb-4">🔍</div>
                  <h2 className="text-2xl font-bold text-surface-900 mb-2">Page not found</h2>
                  <p className="text-surface-800/50 mb-6">The page you're looking for doesn't exist.</p>
                  <a href="/" className="btn-primary">Go Home</a>
                </div>
              </Layout>
            } />
          </Routes>
        </Suspense>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1a1815',
              color: '#fff',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
            },
            success: { iconTheme: { primary: '#f04f1f', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
