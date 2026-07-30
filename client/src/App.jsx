import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import AdminLayout from './components/AdminLayout';
import TenantLayout from './components/TenantLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminRooms from './pages/admin/Rooms';
import AdminTenants from './pages/admin/Tenants';
import AdminPayments from './pages/admin/Payments';
import AdminComplaints from './pages/admin/Complaints';
import AdminNotices from './pages/admin/Notices';
import AdminVisitors from './pages/admin/Visitors';

// Tenant Pages
import TenantDashboard from './pages/tenant/Dashboard';
import TenantPayments from './pages/tenant/Payments';
import TenantComplaints from './pages/tenant/Complaints';
import TenantNotices from './pages/tenant/Notices';

// Home/Root router helper
const HomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-indigo-500">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return user.role === 'Admin' ? (
    <Navigate to="/admin/dashboard" replace />
  ) : (
    <Navigate to="/tenant/dashboard" replace />
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Admin Routes */}
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminLayout>
                    <Routes>
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="rooms" element={<AdminRooms />} />
                      <Route path="tenants" element={<AdminTenants />} />
                      <Route path="payments" element={<AdminPayments />} />
                      <Route path="complaints" element={<AdminComplaints />} />
                      <Route path="notices" element={<AdminNotices />} />
                      <Route path="visitors" element={<AdminVisitors />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </AdminLayout>
                </ProtectedRoute>
              }
            />

            {/* Tenant Routes */}
            <Route
              path="/tenant/*"
              element={
                <ProtectedRoute allowedRoles={['Tenant']}>
                  <TenantLayout>
                    <Routes>
                      <Route path="dashboard" element={<TenantDashboard />} />
                      <Route path="payments" element={<TenantPayments />} />
                      <Route path="complaints" element={<TenantComplaints />} />
                      <Route path="notices" element={<TenantNotices />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </TenantLayout>
                </ProtectedRoute>
              }
            />

            {/* Fallback route redirection */}
            <Route path="/" element={<HomeRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 text-sm rounded-xl py-3 px-4 shadow-xl',
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
